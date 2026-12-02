'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { track } from '@/lib/analytics';
import { properties } from '@/lib/content';
import TelegramTestInquiry from './TelegramTestInquiry';

const dealLabels = {
  all: 'Покупка или аренда',
  sale: 'Покупка',
  rent: 'Аренда',
};

const siluetFormats = {
  all: 'Торговля или офис',
  retail: 'Торговое помещение',
  office: 'Офис Open Space',
};

const formatsByAnchor: Record<string, string> = {
  '#office': 'office',
  '#plan': 'office',
  '#retail': 'retail',
  '#retail-plans': 'retail',
};

function restoreScroll(previousOverflow: { current: string | null }) {
  if (previousOverflow.current === null) return;
  document.body.style.overflow = previousOverflow.current;
  previousOverflow.current = null;
}

type InquiryProps = {
  object?: string;
  format?: string;
  deal?: string;
  label?: string;
  className?: string;
  purpose?: string;
  contextComment?: string;
  usePageContext?: boolean;
};

export default function Inquiry({
  object = '',
  format = 'all',
  deal = 'all',
  label,
  className = 'button',
  purpose = 'conditions',
  contextComment = '',
  usePageContext = false,
}: InquiryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const contactField = useRef<HTMLInputElement>(null);
  const previousOverflow = useRef<string | null>(null);
  const requestId = useRef('');
  const appliedPageContext = useRef({ deal: '', format: '' });
  const [selectedObject, setSelectedObject] = useState(object === 'open-space' ? 'siluet' : object);
  const [selectedFormat, setSelectedFormat] = useState(object === 'open-space' ? 'office' : format);
  const [selectedDeal, setSelectedDeal] = useState(deal);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const isViewing = purpose === 'viewing';
  const action = isViewing ? 'Записаться на просмотр' : 'Запросить условия';
  const property = properties.find(item => item.id === selectedObject);
  const objectName = property?.id === 'kulman' ? property.address : property?.name;
  const formatLabel = siluetFormats[selectedFormat as keyof typeof siluetFormats];
  const context = [
    objectName || 'Выбрать объект',
    selectedObject === 'siluet' && selectedFormat !== 'all' ? formatLabel : '',
    dealLabels[selectedDeal as keyof typeof dealLabels],
  ].filter(Boolean).join(' · ');

  useEffect(() => () => restoreScroll(previousOverflow), []);

  function openInquiry() {
    let activeDeal = selectedDeal;

    if (usePageContext) {
      const query = new URLSearchParams(location.search);
      const currentDeal = query.get('deal');
      const pageDeal = currentDeal === 'sale' || currentDeal === 'rent' ? currentDeal : deal;
      const queryFormat = query.get('format');
      const defaultFormat = queryFormat === 'retail' || queryFormat === 'office' ? queryFormat : format;
      const pageFormat = object === 'siluet' && format === 'all'
        ? formatsByAnchor[location.hash] ?? defaultFormat
        : format;

      if (pageDeal !== appliedPageContext.current.deal) {
        activeDeal = pageDeal;
        setSelectedDeal(pageDeal);
      }

      if (pageFormat !== appliedPageContext.current.format && selectedObject === object) {
        setSelectedFormat(pageFormat);
      }

      appliedPageContext.current = { deal: pageDeal, format: pageFormat };
    }

    setStatus('');
    if (!dialog.current || dialog.current.open) return;
    previousOverflow.current = document.body.style.overflow;
    dialog.current.showModal();
    document.body.style.overflow = 'hidden';
    track('form_open', { objectId: selectedObject, dealType: activeDeal, source: location.pathname });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setStatus('');

    const data = new FormData(event.currentTarget);
    const contact = String(data.get('contact') || '').trim();
    if (!/^(?:@[A-Za-z][A-Za-z0-9_]{4,31}|\+?[\d ()-]{7,24})$/.test(contact)) {
      setStatus('Укажите телефон или Telegram в формате @username.');
      contactField.current?.focus();
      return;
    }

    const area = String(data.get('area') || '').trim();
    const comment = [
      area ? `Желаемая площадь: ${area} м²` : '',
      String(data.get('comment') || '').trim(),
    ].filter(Boolean).join('\n');
    const eventContext = { objectId: selectedObject, dealType: selectedDeal };
    setBusy(true);

    try {
      if (!requestId.current) requestId.current = crypto.randomUUID();
      const response = await fetch('/backend/inquiries.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(data),
          contact,
          comment,
          purpose,
          consent: data.get('consent') === 'on',
          requestId: requestId.current,
          source: location.pathname,
        }),
      });
      const result = response.headers.get('content-type')?.includes('application/json')
        ? await response.json()
        : null;

      if (response.ok && result?.ok) {
        track('form_success', { ...eventContext, source: location.pathname });
        setStatus('Заявка передана. Специалист свяжется с вами.');
        requestId.current = '';
      } else {
        if (!response.ok) track('form_error', eventContext);
        setStatus(result?.error === 'integration_not_configured' || !result
          ? 'Приём заявок ещё не подключён. Ваши данные не отправлены.'
          : 'Не удалось передать заявку. Попробуйте ещё раз позже.');
      }
    } catch {
      track('form_error', eventContext);
      setStatus('Связь недоступна. Данные не отправлены. Попробуйте позже.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={openInquiry}>
        {label || action}<span aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialog} className="inquiry-dialog" aria-labelledby={titleId}
        onClose={() => restoreScroll(previousOverflow)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        <button type="button" className="dialog-close" onClick={() => dialog.current?.close()} aria-label="Закрыть форму">×</button>
        <h2 id={titleId}>{isViewing ? 'Запись на просмотр' : 'Запросить условия'}</h2>
        {process.env.NEXT_PUBLIC_PAGES_DEMO === 'true' ? (
          <p className="form-note">Демонстрационная версия. Приём заявок здесь отключён.</p>
        ) : process.env.NEXT_PUBLIC_TELEGRAM_TEST === 'true' ? (
          <TelegramTestInquiry />
        ) : (
          <form onSubmit={submit}>
            <label>
              Телефон или Telegram
              <input ref={contactField} autoComplete="tel" name="contact" required maxLength={64} placeholder="+375 … или @username" />
            </label>
            <details className="inquiry-object-picker">
              <summary><span>{context}</span><span className="inquiry-context-action">Изменить</span></summary>
              <label>
                Интересующий объект
                <select name="object" value={selectedObject} onChange={event => {
                  setSelectedObject(event.target.value);
                  setSelectedFormat('all');
                }}>
                  <option value="">Помогите выбрать</option>
                  {properties.map(item => <option key={item.id} value={item.id}>{item.name} · {item.address}</option>)}
                </select>
              </label>
              {selectedObject === 'siluet' ? (
                <label>
                  Тип помещения
                  <select name="format" value={selectedFormat} onChange={event => setSelectedFormat(event.target.value)}>
                    {Object.entries(siluetFormats).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
                  </select>
                </label>
              ) : (
                <input type="hidden" name="format" value={selectedObject === 'kulman' ? 'building' : 'all'} />
              )}
              <label>
                Что рассматриваете
                <select name="deal" value={selectedDeal} onChange={event => setSelectedDeal(event.target.value)}>
                  {Object.entries(dealLabels).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
                </select>
              </label>
            </details>
            <details className="inquiry-extra">
              <summary>Дополнительные параметры <span aria-hidden="true">+</span></summary>
              <label>
                Желаемая площадь, м² <span className="optional">необязательно</span>
                <input name="area" maxLength={40} placeholder="Например, 30–60" />
              </label>
              <label>
                Как к вам обращаться <span className="optional">необязательно</span>
                <input autoComplete="given-name" name="name" maxLength={80} />
              </label>
              <label>
                Ваша задача <span className="optional">необязательно</span>
                <textarea name="comment" rows={2} maxLength={1200} defaultValue={contextComment} placeholder="Площадь, формат бизнеса, сроки" />
              </label>
            </details>
            <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <label className="consent">
              <input type="checkbox" name="consent" required />
              <span>Я согласен с <Link href="/privacy/" onClick={() => dialog.current?.close()}>условиями обработки данных</Link></span>
            </label>
            <p className="form-note">Приём заявок пока не подключён</p>
            <button disabled={busy} className="button" type="submit">
              {busy ? 'Отправляем…' : action}<span aria-hidden="true">↗</span>
            </button>
            <p role="status">{status}</p>
          </form>
        )}
      </dialog>
    </>
  );
}
