export function createPoll(question, options) {
  const votes = Object.fromEntries(options.map((o) => [o, 0]));
  return {
    vote(option) {
      if (!(option in votes)) return false;
      votes[option] += 1;
      return true;
    },
    snapshot(viewers) {
      return { type: "state", question, votes: { ...votes }, viewers };
    },
  };
}
