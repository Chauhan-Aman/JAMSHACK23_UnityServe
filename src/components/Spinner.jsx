import React from 'react';

const Spinner = ({ label = 'Loading campus listings...' }) => {
    return (
        <div className="us-spinner-wrap" role="status" aria-live="polite">
            <div className="us-loading-ring" />
            <span className="small">{label}</span>
        </div>
    );
};

export default Spinner;
