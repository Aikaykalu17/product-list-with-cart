import { cartState } from './state-and-dom.js';

export const saveStateToLocaleStorage = function () {
  localStorage.setItem('shoppingCartState', JSON.stringify(cartState));
};

export const getCartItemCount = function () {
  // Get an array of all items objects from the cartState.
  //   When a product is added to the cart, the Object.values(cartState) extracts the properties of that object.
  // The reduce method now uses the quantity(number of selections) and adds it to 0, That is how we get the count.
  const cartItems = Object.values(cartState);
  // ///////////////////////////////////////

  //   Use the reduce array method to sum the quantity property of each item.
  // This is 0 + 1 = 1. Since the count(acc) is starting at 0, if the user makes a selection, it becomes 0 + 1(the new selection) and 1 is added to the acc.
  // if the user increases the selection to 2, or addds another product to the cart, then it becomes 1 + 1 = 2, and 2 is added to the acc, making it the current value, and the "Your Cart" span is updated with the current value in the accumulator(acc)..

  return cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // /////////////////////////////////////////////////////////
};

// Calculates the total price and updates the order-total display.
export const calculateOrderTotal = function () {
  // Whenever a product is added to the cart, it goes to the cartState object.

  // This gets the exact product that was clicked on/added to the cart.
  const cartItems = Object.values(cartState);

  // acc is the accumulator that holds or stores the current value. item is the variable holding the properties of the object of the product that was clicked/ added to the cart.
  const finalTotal = cartItems.reduce((acc, item) => {
    //   //////////////////////////////////

    // If the quantity of the product that is in the cart or added to the cart is less than zero or it is no longer in the cart, no calculation will happen.
    // The price will not be multiplied by the quantity, because the quantity is zerp. It is a guard clause.
    if (item.quantity <= 0) {
      return acc;
    }
    // The price of the exact object/product that was clicked on or added to the cartState.
    const price = Number(item.price) || 0;
    // ////////////////////////////////

    // The quantity of the exact object/product that was clicked on or added to the cartState.
    const quantity = Number(item.quantity) || 0;
    // //////////////////////////

    // If the quantity is greater than 0, the price is multiplied by the quantity, that is $6.50 x 1 = $6.5, and $6.5 is added to the acc. If another product is addded to the cart, let's say the price is %8.00, the calculation is $8.00 multiplied by one(default quantity until the user increases it), equals to $8. $8 plus the previous $6.5 is now equals to %14.5, and it is added to the acc, making it the current value.
    return acc + price * quantity;
  }, 0);
  //   ////////////////////////////////////////////////////

  // Then it returns the finalTotal, which is the current value stored in the accmulator(acc).
  return finalTotal;
  //   ////////////////////
};
