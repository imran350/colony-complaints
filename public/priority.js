// Priority Badge Functions - Loaded before app.js
function getPriorityBadge(priority) {
    const priorityLower = (priority || 'Medium').toLowerCase();
    const icons = {
        high: '🔴',
        medium: '🟡',
        low: '🟢'
    };

    return `<span class="priority-badge priority-${priorityLower}">
        ${icons[priorityLower] || icons.medium} ${priority || 'Medium'}
    </span>`;
}

function getPriorityColor(priority) {
    const colors = {
        high: '#dc2626',
        medium: '#d97706',
        low: '#059669'
    };
    return colors[(priority || 'Medium').toLowerCase()] || colors.medium;
}

console.log('✅ Priority functions loaded');
