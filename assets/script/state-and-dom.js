// Application State

// The variable where the shoppingCartState in the locale storage is being stored.
const localData = localStorage.getItem('shoppingCartState');

// If there is data in the localData variable which fetches the data stored in the locale storage with the name,'shoppingCartState', then it should fetch that data. If there is none, the cartState should be set to empty.
export let cartState = localData ? JSON.parse(localData) : {};
// ////////////////////////////////////////////////////////

// Main app element references
export const gridBox = document.querySelectorAll('.box');
export const imgDiv = document.querySelector('.img-bg');
export const gridContainer = document.querySelector('.grid-container');
export const totalItemsCountSpan = document.querySelector('.total-item-count');
export const cartDetailsList = document.querySelector('.cart-details-list');
export const emptyCartState = document.querySelector('.empty-cart-state');
export const orderTotalAmount = document.querySelector('.order-total-amount');
export const confirmOrderBtn = document.querySelector('.confirm-order-btn');
export const displayCart = document.querySelector('.display-cart');
export const cartSummaryFooter = document.querySelector('.cart-summary-footer');
export const cartSpan = document.querySelector('.cart-span');
export const cartDiv = document.querySelector('.cart-div');
export const appContainer =
  document.getElementById('app-container') || document.body;
// ///////////////////////////////////////

// Modal Overlay
export const orderModal = document.getElementById('order-modal');
export const modalCartSummary = document.querySelector('.modal-cart-summary');
export const startNewOrderBtn = document.getElementById('start-new-order-btn');
export const confirmOrderButton = document.getElementById('confirm-order-btn');
export const modalOverlay = document.querySelector('.modal-overlay');
export const cancelSvg = document.querySelector('.cancel-svg');
// ///////////////////////////////////
