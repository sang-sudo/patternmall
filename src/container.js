// 의존성 조립: 구현체를 만들어 Facade·스토어에 주입한다. UI는 여기서 꺼낸 객체만 쓴다.
import { FakePayAdapter } from './patterns/adapter/FakePayAdapter.js';
import { buildCheckoutChain } from './patterns/chain/buildCheckoutChain.js';
import { CommandHistory } from './patterns/command/CommandHistory.js';
import { PricingService } from './patterns/strategy/PricingService.js';
import { AuthFacade } from './services/auth/AuthFacade.js';
import { CartService } from './services/cart/CartService.js';
import { CatalogService } from './services/catalog/CatalogService.js';
import { CheckoutFacade } from './services/checkout/CheckoutFacade.js';
import { OrderService } from './services/orders/OrderService.js';
import { CartRepository } from './services/repositories/CartRepository.js';
import { CouponRepository } from './services/repositories/CouponRepository.js';
import { OrderRepository } from './services/repositories/OrderRepository.js';
import { ProductRepository } from './services/repositories/ProductRepository.js';
import { UserRepository } from './services/repositories/UserRepository.js';
import { AuthStore } from './store/AuthStore.js';
import { CartStore } from './store/CartStore.js';
import { FakePaySDK } from './vendor/fakepay-sdk.js';

const productRepo = new ProductRepository();
const cartRepo = new CartRepository();
const orderRepo = new OrderRepository();
const couponRepo = new CouponRepository();
const userRepo = new UserRepository();

export const authFacade = new AuthFacade({ users: userRepo });
export const authStore = new AuthStore(authFacade);

export const cartHistory = new CommandHistory();
export const cartStore = new CartStore(cartRepo, cartHistory);
export const cartService = new CartService({ cartRepo, cartStore, history: cartHistory, authStore });

export const catalog = new CatalogService({ products: productRepo });
export const orderService = new OrderService({ orders: orderRepo });

export const checkout = new CheckoutFacade({
  validator: buildCheckoutChain(productRepo),
  pricing: new PricingService(couponRepo),
  payment: new FakePayAdapter(new FakePaySDK()),
  orders: orderRepo,
  cart: cartStore,
});
