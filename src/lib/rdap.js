
const RDAP_URL = 'https://rdap.org/ip/';

/**
 * Retrieve RDAP information for an IP address.
 */
export async function lookupIp(ip) {
    if (!ip || !ip.trim()) {
        throw new Error('An IP address is required.');
    }

    const response = await fetch(
        `${RDAP_URL}${encodeURIComponent(ip.trim())}`,
        {
            headers: {
                Accept: 'application/rdap+json, application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(
            `RDAP lookup failed: ${response.status} ${response.statusText}`
        );
    }

    const data = await response.json();

    return formatRdap(data);
}

/**
 * Format the raw RDAP response.
 */
export function formatRdap(data) {
    return {
        ...data,
        status: data.status || [],
        registered: getEventDate(data, 'registration'),
        updated: getEventDate(data, 'last changed'),
        entities: getEntities(data.entities || []),
        remarks: (data.remarks || [])
            .flatMap(r => r.description || [])
    };
}

/**
 * Extract and format an RDAP event date.
 */
function getEventDate(data, eventName) {
    const event = (data.events || []).find(
        e => e.eventAction === eventName
    );

    return event?.eventDate
        ? new Date(event.eventDate).toLocaleString()
        : null;
}

/**
 * Extract organization and contact information.
 */
function getEntities(entities) {
    return entities.map(entity => {
        const vcard = entity.vcardArray?.[1] || [];

        const getVcardValue = name => {
            const item = vcard.find(v => v[0] === name);
            return item ? item[3] : null;
        };

        return {
            name: getVcardValue('fn') ||
                getVcardValue('org') ||
                entity.handle ||
                'Unknown',

            email: getVcardValue('email'),
            phone: getVcardValue('tel'),
            roles: (entity.roles || []).join(', ')
        };
    });
}

/**
 * Convert RDAP information into displayable table rows.
 */
export function getRdapDetails(data) {
    if (!data) return [];

    const fields = {
        'IP Range': data.startAddress && data.endAddress
            ? `${data.startAddress} - ${data.endAddress}`
            : null,
        'IP Version': data.ipVersion,
        'Network Name': data.name,
        'Network Type': data.type,
        'Country': data.country,
        'Registry': data.port43,
        'Handle': data.handle,
        'Parent Handle': data.parentHandle,
        'Status': (data.status || []).join(', '),
        'Registered': data.registered,
        'Last Updated': data.updated
    };

    return Object.entries(fields)
        .filter(([key, value]) => value)
        .map(([label, value]) => ({ label, value }));
}
