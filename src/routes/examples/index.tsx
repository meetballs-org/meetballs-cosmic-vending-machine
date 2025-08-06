import { useMachine } from '@xstate/react';
import { moneyMachine } from '../../state/moneyMachine';

import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/examples/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [state, send] = useMachine(moneyMachine);

  const handleInsertCoin = (value: number) => {
    send({ type: 'INSERT_COIN', value });
  };

  const handleInsertBill = (value: number) => {
    send({ type: 'INSERT_BILL', value });
  };

  const handleMakePurchase = (cost: number) => {
    send({ type: 'MAKE_PURCHASE', cost });
  };

  const handleReturnChange = () => {
    send({ type: 'RETURN_CHANGE' });
  };

  const handleReset = () => {
    send({ type: 'RESET' });
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Vending Machine Credits</h2>
      
      {/* Display current state and credits */}
      <div className="mb-4 p-3 bg-gray-100 rounded">
        <div className="text-lg font-semibold">State: {state.value}</div>
        <div className="text-lg">Credits: ${state.context.credits.toFixed(2)}</div>
        <div className="text-sm text-gray-600">
          Total Inserted: ${state.context.totalInserted.toFixed(2)}
        </div>
      </div>

      {/* Status Messages */}
      {state.matches('insufficientFunds') && (
        <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">
          Insufficient funds for purchase!
        </div>
      )}
      
      {state.matches('processingPurchase') && (
        <div className="mb-4 p-2 bg-blue-100 text-blue-700 rounded">
          Processing purchase...
        </div>
      )}
      
      {state.matches('returningChange') && (
        <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">
          Dispensing change...
        </div>
      )}

      {/* Money insertion buttons */}
      <div className="mb-4">
        <h3 className="font-semibold mb-2">Insert Money:</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleInsertCoin(0.25)}
            className="p-2 bg-yellow-400 text-black rounded hover:bg-yellow-500"
            disabled={state.matches('processingPurchase') || state.matches('returningChange')}
          >
            Quarter ($0.25)
          </button>
          <button
            onClick={() => handleInsertCoin(0.50)}
            className="p-2 bg-gray-400 text-black rounded hover:bg-gray-500"
            disabled={state.matches('processingPurchase') || state.matches('returningChange')}
          >
            Half Dollar ($0.50)
          </button>
          <button
            onClick={() => handleInsertBill(1)}
            className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
            disabled={state.matches('processingPurchase') || state.matches('returningChange')}
          >
            $1 Bill
          </button>
          <button
            onClick={() => handleInsertBill(5)}
            className="p-2 bg-green-600 text-white rounded hover:bg-green-700"
            disabled={state.matches('processingPurchase') || state.matches('returningChange')}
          >
            $5 Bill
          </button>
        </div>
      </div>

      {/* Purchase buttons */}
      <div className="mb-4">
        <h3 className="font-semibold mb-2">Make Purchase:</h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => handleMakePurchase(1.25)}
            className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            disabled={!state.matches('hasCredits') || state.context.credits < 1.25}
          >
            Soda ($1.25)
          </button>
          <button
            onClick={() => handleMakePurchase(1.50)}
            className="p-2 bg-purple-500 text-white rounded hover:bg-purple-600"
            disabled={!state.matches('hasCredits') || state.context.credits < 1.50}
          >
            Chips ($1.50)
          </button>
          <button
            onClick={() => handleMakePurchase(2.00)}
            className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
            disabled={!state.matches('hasCredits') || state.context.credits < 2.00}
          >
            Sandwich ($2.00)
          </button>
          <button
            onClick={() => handleMakePurchase(0.75)}
            className="p-2 bg-orange-500 text-white rounded hover:bg-orange-600"
            disabled={!state.matches('hasCredits') || state.context.credits < 0.75}
          >
            Candy ($0.75)
          </button>
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleReturnChange}
          className="flex-1 p-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          disabled={!state.matches('hasCredits') || state.context.credits === 0}
        >
          Return Change
        </button>
        <button
          onClick={handleReset}
          className="flex-1 p-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Reset
        </button>
      </div>
    </div>
  );
};
