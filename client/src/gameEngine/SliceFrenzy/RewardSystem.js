export default class RewardSystem {
  static resolve(score) {
    return {
      score,
      label: 'Better luck next time!',
      code: null,
      tierIndex: 0,
    };
  }

  static nextTierProgress() {
    return {
      hasNext: false,
      remaining: 0,
      next: null,
    };
  }
}