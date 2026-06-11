const fs = require('fs');

const PLAN_DATA = {
  FREE: { members: ['owner'] },
  PREMIUM: { members: ['owner', 'mem_p1', 'mem_p2', 'mem_p3'] }
};

let baseBoard = PLAN_DATA.FREE;
// User adds a member during FREE plan
let history = ['add_assignee_new_member'];

// What happens on reload if baseBoard changes because of upgrade?
let newBaseBoard = PLAN_DATA.PREMIUM;

// If we replay history on newBaseBoard:
let replayedMembers = [...newBaseBoard.members];
history.forEach(cmd => {
    replayedMembers.push('new_member');
});

console.log("Replayed members on PREMIUM baseBoard:", replayedMembers);
// Output: ['owner', 'mem_p1', 'mem_p2', 'mem_p3', 'new_member']
