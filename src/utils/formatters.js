export const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('ru-RU');
};

export const formatRating = (value) => {
    return value ? Number(value).toFixed(1) : '-';
};

export const getRatingSeverity = (value) => {
    if (!value) return null;
    if (value >= 8) return 'success';
    if (value >= 5) return 'warning';
    return 'danger';
};

export const parseScreenshots = (screenshots) => {
    if (!screenshots) return [];
    if (Array.isArray(screenshots)) return screenshots;
    try {
        const parsed = JSON.parse(screenshots);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};
