import React from 'react';

function Alert(props) {
    if (!props.alert) {
        return null;
    }

    const capitalize = (word) => {
        if (word === 'danger') {
            word = 'error';
        }
        const lower = String(word || '').toLowerCase();
        return lower.charAt(0).toUpperCase() + lower.slice(1);
    };

    const variantClass = props.alert.type === 'success' ? 'is-success' : 'is-danger';

    return (
        <div className="us-toast-wrap" role="status" aria-live="polite">
            <div className={`us-toast ${variantClass} ${props.sideAlert || ''}`}>
                <div>
                    <strong className="me-1">{capitalize(props.alert.type)}:</strong>
                    <span>{props.alert.msg}</span>
                </div>
            </div>
        </div>
    );
}

export default Alert;
