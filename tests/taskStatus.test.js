const {canTransition, validateTransition} = require('../src/services/taskStatusService');


describe('task status transitions', () => {
  
    test('allows happy path transitions', () => {
        expect(canTransition('TODO', 'IN_PROGRESS')).toBe(true)
        expect(canTransition('IN_PROGRESS', 'IN_REVIEW')).toBe(true)
        expect(canTransition('IN_REVIEW', 'DONE')).toBe(true)
    });

     test('reject invalid transitions', () => {
        expect(canTransition('TODO', 'DONE')).toBe(false)
        expect(() => validateTransition('TODO', 'DONE')).toThrow('cannot transitions task from todo and done')
    });

     test('allows blocked recovery path', () => {
        expect(canTransition('BLOCKED', 'IN_PROGRESS')).toBe(true)
    });
});
