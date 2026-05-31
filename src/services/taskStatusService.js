const AppError = require('../utils/appError');

const transitions = {
    TODO: ['IN_PROGRESS', 'BLOCKED'],
    IN_PROGRESS: ['IN_REVIEW', 'BLOCKED'],
    IN_REVIEW: ['DONE', 'BLOCKED'],
    BLOCKED: ['IN_PROGRESS'],
    DONE: [],
}

function canTransition(from, to) {
    return (transitions[from] || []).includes(to);
}

function validateTransition(from, to) {
    if(!canTransition(from, to)) {
        throw new AppError(400, 'INVALID_TRANSITION', `cannot transition task from ${from} to ${to}`);
    }
}

module.exports = {canTransition, validateTransition, transitions};