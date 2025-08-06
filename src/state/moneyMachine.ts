import { setup, assign } from 'xstate';

interface MoneyContext {
  credits: number;
  totalInserted: number;
}

type MoneyEvent =
  | { type: 'INSERT_COIN'; value: number }
  | { type: 'INSERT_BILL'; value: number }
  | { type: 'MAKE_PURCHASE'; cost: number }
  | { type: 'RETURN_CHANGE' }
  | { type: 'RESET' };

export const moneyMachine = setup({
  types: {
    context: {} as MoneyContext,
    events: {} as MoneyEvent,
  },
  guards: {
    hasValidAmount: ({ event }) => {
      return (event.type === 'INSERT_COIN' || event.type === 'INSERT_BILL') && event.value > 0;
    },
    canAffordPurchase: ({ context, event }) => {
      return event.type === 'MAKE_PURCHASE' && context.credits >= event.cost;
    },
    hasCreditsRemaining: ({ context }) => context.credits > 0,
  },
  actions: {
    addCredits: assign({
      credits: ({ context, event }) => {
        if (event.type === 'INSERT_COIN' || event.type === 'INSERT_BILL') {
          return context.credits + event.value;
        }
        return context.credits;
      },
      totalInserted: ({ context, event }) => {
        if (event.type === 'INSERT_COIN' || event.type === 'INSERT_BILL') {
          return context.totalInserted + event.value;
        }
        return context.totalInserted;
      },
    }),
    deductCredits: assign({
      credits: ({ context, event }) => {
        if (event.type === 'MAKE_PURCHASE') {
          return context.credits - event.cost;
        }
        return context.credits;
      },
    }),
    resetCredits: assign({
      credits: 0,
      totalInserted: 0,
    }),
  },
}).createMachine({
  id: 'moneyMachine',
  initial: 'idle',
  context: {
    credits: 0,
    totalInserted: 0,
  },
  states: {
    idle: {
      on: {
        INSERT_COIN: {
          target: 'hasCredits',
          actions: 'addCredits',
          guard: 'hasValidAmount',
        },
        INSERT_BILL: {
          target: 'hasCredits',
          actions: 'addCredits',
          guard: 'hasValidAmount',
        },
      },
    },
    hasCredits: {
      on: {
        INSERT_COIN: {
          actions: 'addCredits',
          guard: 'hasValidAmount',
        },
        INSERT_BILL: {
          actions: 'addCredits',
          guard: 'hasValidAmount',
        },
        MAKE_PURCHASE: [
          {
            target: 'processingPurchase',
            guard: 'canAffordPurchase',
          },
          {
            target: 'insufficientFunds',
          },
        ],
        RETURN_CHANGE: {
          target: 'returningChange',
        },
        RESET: {
          target: 'idle',
          actions: 'resetCredits',
        },
      },
    },
    processingPurchase: {
      entry: 'deductCredits',
      always: [
        {
          target: 'hasCredits',
          guard: 'hasCreditsRemaining',
        },
        {
          target: 'idle',
        },
      ],
    },
    insufficientFunds: {
      after: {
        2000: 'hasCredits', // Return to hasCredits after 2 seconds
      },
    },
    returningChange: {
      entry: 'resetCredits',
      after: {
        1000: 'idle', // Return to idle after dispensing change
      },
    },
  },
});
