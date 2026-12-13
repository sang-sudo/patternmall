import { ValidationError } from '../../domain/errors.js';
import { Engraving } from './Engraving.js';
import { ExtendedWarranty } from './ExtendedWarranty.js';
import { GiftWrap } from './GiftWrap.js';
import { BaseProductItem } from './ProductItem.js';

const decorators = { giftWrap: GiftWrap, engraving: Engraving, extendedWarranty: ExtendedWarranty };

/**
 * 선택한 옵션 코드 순서대로 상품을 겹겹이 감싼다. 옵션 가격은 Firestore productOptions에서 온다.
 * @param product   Product (basePrice, name)
 * @param selected  ['giftWrap', 'extendedWarranty', ...]
 * @param optionDocs { [code]: {code, label, price} }
 */
export const decorateWithOptions = (product, selected, optionDocs, engravingText = '') =>
  selected.reduce((item, code) => {
    const Decorator = decorators[code];
    const option = optionDocs[code];
    if (!Decorator || !option) throw new ValidationError('UNKNOWN_OPTION', `알 수 없는 옵션: ${code}`);
    return new Decorator(item, { code, ...option }, engravingText);
  }, new BaseProductItem(product));
