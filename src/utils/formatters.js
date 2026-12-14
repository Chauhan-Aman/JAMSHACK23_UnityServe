export const OPTION_META = {
    SELL: { label: 'For Sale', shortLabel: 'Buy', badgeClass: 'us-badge-sell', cta: 'BUY NOW' },
    RENT: { label: 'For Rent', shortLabel: 'Rent', badgeClass: 'us-badge-rent', cta: 'RENT NOW' },
    DONATE: { label: 'Donation', shortLabel: 'Donate', badgeClass: 'us-badge-donate', cta: 'CLAIM NOW' },
    REQUEST: { label: 'Request', shortLabel: 'Request', badgeClass: 'us-badge-request', cta: 'FULFILL NOW' }
};

export const formatPrice = (amount, option) => {
    const num = Number(amount);
    if ((option === 'DONATE' || option === 'REQUEST') && (!amount || num === 0)) {
        return 'Free';
    }
    if (!Number.isNaN(num) && String(amount).trim() !== '') {
        return `Rs. ${num.toLocaleString('en-IN')}`;
    }
    return `Rs. ${amount || '0'}`;
};

export const formatRelativeDate = (dateValue) => {
    if (!dateValue) return 'Recently';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return 'Recently';
    const diffMs = Date.now() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
};

