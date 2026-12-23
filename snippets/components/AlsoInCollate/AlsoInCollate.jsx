import './AlsoInCollate.css';

// Callout for a feature that OpenMetadata doesn't have and Collate does.
// Use at most one per page, after the instructions.
// `placement` follows <surface>.<page>.<slot>, for example "docs.anomaly-detection.callout".
// UTM values and the click event match CollateLink in open-metadata/openmetadata-site.
export const AlsoInCollate = ({ href, linkText, placement, children }) => {
    const url = new URL(href);
    url.searchParams.set('utm_source', 'omd');
    url.searchParams.set('utm_medium', 'omd-internal');
    url.searchParams.set('utm_campaign', 'omd-to-clt');
    url.searchParams.set('utm_content', placement);

    const handleClick = () => {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'collate_click', placement });
    };

    return (
        <aside className="also-in-collate" aria-label="Also in Collate">
            <span className="also-in-collate-label">Also in Collate</span>
            <div className="also-in-collate-text">{children}</div>
            <a
                className="also-in-collate-link"
                href={url.toString()}
                target="_blank"
                rel="noopener"
                onClick={handleClick}
            >
                {linkText} <span aria-hidden="true">→</span>
            </a>
        </aside>
    );
};
