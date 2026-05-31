function ok(value, message) {
    if (!value) {
        throw new Error(message);
    }
}

function isFutureDate(dateValue) {
    const date = new Date(dateValue);

    return (
        !isNaN(date.getTime()) &&
        date.getTime() > Date.now()
    );
}

module.exports = {
    ok,
    isFutureDate,
};