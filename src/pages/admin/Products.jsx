import { useEffect, useState } from 'react';
import { catalog } from '../../container.js';
import { CATEGORIES, categoryLabel } from '../../domain/constants.js';
import { messageFor } from '../../lib/errorMessages.js';
import { won } from '../../lib/format.js';
import s from '../../styles/ui.module.css';

// 카테고리별 폼 필드. 저장 시 Factory Method(creatorFor)가 카테고리 객체를 만들고 검증한다.
const ATTRIBUTE_FIELDS = {
  clothing: [
    { key: 'sizes', label: '사이즈 (쉼표로 구분)', placeholder: 'S, M, L', parse: (v) => v.split(',').map((x) => x.trim()).filter(Boolean), format: (v) => (v ?? []).join(', ') },
    { key: 'material', label: '소재', placeholder: '면 100%' },
  ],
  electronics: [
    { key: 'brand', label: '브랜드', placeholder: 'Patternix' },
    { key: 'warrantyMonths', label: '보증 기간(개월)', type: 'number', parse: (v) => (v === '' ? undefined : Number(v)) },
  ],
  book: [
    { key: 'author', label: '저자' },
    { key: 'isbn', label: 'ISBN', placeholder: '9780201633610' },
  ],
};
const OPTION_CODES = [['giftWrap', '선물 포장'], ['engraving', '각인'], ['extendedWarranty', '보증 연장']];

const emptyForm = (category = 'clothing') => ({
  id: null, name: '', category, basePrice: '', stock: '', imageUrl: '', description: '', optionCodes: ['giftWrap'], attributes: {}, salesCount: 0, createdAt: null,
});

const toForm = (p) => {
  const attrs = p.getAttributes();
  const formatted = Object.fromEntries(ATTRIBUTE_FIELDS[p.category].map((f) => [f.key, f.format ? f.format(attrs[f.key]) : (attrs[f.key] ?? '')]));
  return { ...p.toData(), id: p.id, basePrice: String(p.basePrice), stock: String(p.stock), attributes: formatted };
};

const toValues = (form) => ({
  ...form,
  basePrice: Number(form.basePrice),
  stock: Number(form.stock),
  createdAt: form.createdAt ?? new Date(),
  attributes: Object.fromEntries(ATTRIBUTE_FIELDS[form.category].map((f) => {
    const raw = form.attributes[f.key] ?? '';
    return [f.key, f.parse ? f.parse(String(raw)) : String(raw).trim()];
  })),
});

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => catalog.watchProducts(setProducts, (e) => setMessage({ type: 'error', text: messageFor(e) })), []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setAttr = (key) => (e) => setForm({ ...form, attributes: { ...form.attributes, [key]: e.target.value } });
  const toggleOption = (code) => setForm({
    ...form, optionCodes: form.optionCodes.includes(code) ? form.optionCodes.filter((c) => c !== code) : [...form.optionCodes, code],
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await catalog.saveProduct(toValues(form));
      setMessage({ type: 'success', text: form.id ? '상품을 수정했습니다.' : '상품을 등록했습니다.' });
      setForm(emptyForm(form.category));
    } catch (err) {
      setMessage({ type: 'error', text: messageFor(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={s.page}>
      <h1 className={s.pageTitle}>상품 관리</h1>
      <div className={s.twoCol} style={{ gridTemplateColumns: 'minmax(0,1fr) 400px' }}>
        <div className={`${s.card} ${s.tableWrap}`} style={{ padding: 0 }}>
          <table className={s.table}>
            <thead><tr><th>상품</th><th>카테고리</th><th className={s.right}>가격</th><th className={s.right}>재고</th><th /></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong><div className={`${s.muted} ${s.small}`}>{p.getSpecLabel()}</div></td>
                  <td>{categoryLabel(p.category)}</td>
                  <td className={s.right}>{won(p.basePrice)}</td>
                  <td className={s.right}>{p.stock}</td>
                  <td><button type="button" className={`${s.btn} ${s.sm}`} onClick={() => { setForm(toForm(p)); setMessage(null); }}>수정</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className={`${s.card} ${s.stack}`} onSubmit={onSubmit}>
          <div className={s.spread}>
            <h2 className={s.sectionTitle} style={{ margin: 0 }}>{form.id ? '상품 수정' : '새 상품 등록'}</h2>
            {form.id && <button type="button" className={`${s.btn} ${s.sm} ${s.ghost}`} onClick={() => setForm(emptyForm())}>새로 만들기</button>}
          </div>
          <label className={s.field}>카테고리
            <select className={s.select} value={form.category} disabled={Boolean(form.id)} onChange={(e) => setForm({ ...form, category: e.target.value, attributes: {} })}>
              {CATEGORIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
          </label>
          <label className={s.field}>상품명<input className={s.input} value={form.name} onChange={set('name')} /></label>
          <div className={s.row}>
            <label className={`${s.field} ${s.grow}`}>가격(원)<input className={s.input} type="number" min="0" step="100" value={form.basePrice} onChange={set('basePrice')} /></label>
            <label className={`${s.field} ${s.grow}`}>재고<input className={s.input} type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
          </div>

          <fieldset className={s.stack} style={{ border: '1px dashed var(--line)', borderRadius: 10, padding: 12, margin: 0 }}>
            <legend className={`${s.muted} ${s.small}`}>{categoryLabel(form.category)} 전용 속성</legend>
            {ATTRIBUTE_FIELDS[form.category].map((f) => (
              <label key={f.key} className={s.field}>{f.label}
                <input className={s.input} type={f.type ?? 'text'} placeholder={f.placeholder} value={form.attributes[f.key] ?? ''} onChange={setAttr(f.key)} />
              </label>
            ))}
          </fieldset>

          <label className={s.field}>이미지 URL<input className={s.input} value={form.imageUrl} onChange={set('imageUrl')} /></label>
          <label className={s.field}>설명<textarea className={s.textarea} value={form.description} onChange={set('description')} /></label>
          <div className={s.field}>선택 가능 옵션
            <div className={`${s.row} ${s.wrap}`}>
              {OPTION_CODES.map(([code, label]) => (
                <label key={code} className={s.row} style={{ gap: 6, fontWeight: 400 }}>
                  <input type="checkbox" checked={form.optionCodes.includes(code)} onChange={() => toggleOption(code)} />{label}
                </label>
              ))}
            </div>
          </div>
          {message && <div className={message.type === 'error' ? s.alert : s.success}>{message.text}</div>}
          <button className={`${s.btn} ${s.primary} ${s.block}`} disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
        </form>
      </div>
    </div>
  );
}
