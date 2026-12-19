'use client';

import {useEffect, useId, useRef, useState, type FormEvent} from 'react';
import Link from 'next/link';
import {track} from '@/lib/analytics';
import {properties} from '@/lib/content';
import TelegramTestInquiry from './TelegramTestInquiry';
import styles from './Inquiry.module.css';

type InquiryProps = {
  object?: string;
  format?: string;
  deal?: string;
  label?: React.ReactNode;
  className?: string;
  purpose?: string;
  contextComment?: string;
  unitLabel?: string;
};

const endpoint = '/backend/inquiries.php';
const testMode = process.env.NEXT_PUBLIC_TELEGRAM_TEST === 'true';

export default function Inquiry({
  object = '', format = 'all', deal = 'all', label = 'Запросить условия',
  className = 'button', purpose = 'conditions', contextComment = '', unitLabel = '',
}: InquiryProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selectedObject, setSelectedObject] = useState(object === 'open-space' ? 'siluet' : object);
  const [selectedFormat, setSelectedFormat] = useState(object === 'open-space' ? 'office' : format);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);
  const key = useRef('');
  const callback = purpose === 'callback';
  const statusId = useId();
  const contactError = callback ? 'Укажите номер телефона, от 7 до 15 цифр.' : 'Укажите телефон или Telegram в формате @username.';
  const successMessage = callback ? 'Заявка передана. Специалист перезвонит вам.' : 'Заявка передана. Специалист свяжется с вами.';
  const contactInvalid = status === contactError;
  const contactFeedback = {
    'aria-invalid': contactInvalid,
    'aria-describedby': contactInvalid ? statusId : undefined,
    onChange: () => {if (contactInvalid) setStatus('')},
  };
  const heading = callback ? 'Обратный звонок' : purpose === 'viewing' ? 'Запись на просмотр' : 'Запросить условия';
  const submitLabel = callback ? 'Заказать звонок' : purpose === 'viewing' ? 'Записаться на просмотр' : 'Запросить условия';
  const selectedName = properties.find(p => p.id === selectedObject)?.name;
  const formatLabel = selectedObject === 'siluet' && selectedFormat !== 'all'
    ? ' · ' + (selectedFormat === 'office' ? 'Офис' : 'Торговое помещение') : '';

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    function unlock() {
      document.body.style.overflow = '';
    }
    dialog.addEventListener('close', unlock);
    return () => {
      dialog.removeEventListener('close', unlock);
      if (dialog.open) unlock();
    };
  }, []);

  async function openForm() {
    ref.current?.showModal();
    document.body.style.overflow = 'hidden';
    setStatus('');
    track('form_open', {objectId: selectedObject, dealType: deal, source: location.pathname});
    if (process.env.NEXT_PUBLIC_PAGES_DEMO === 'true') { setReady(false); return; }
    if (!testMode) {
      setReady(null);
      try {
        const response = await fetch(endpoint, {method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(6000)});
        setReady(response.status === 204);
      } catch {
        setReady(false);
      }
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !ready) return;
    const fd = new FormData(event.currentTarget);
    const contact = String(fd.get('contact') || '').trim();
    const phone = contact.replace(/[ ()-]/g, '');
    const validPhone = contact.length <= 25 && /^\+?\d{7,15}$/.test(phone) && /^\+?[\d ()-]+$/.test(contact);
    if (callback ? !validPhone : !/^(?:@[A-Za-z][A-Za-z0-9_]{4,31}|\+?[\d ()-]{7,24})$/.test(contact)) {
      setStatus(contactError);
      return;
    }
    setBusy(true);
    setStatus('');
    const dealType = String(fd.get('deal') || deal);
    const area = String(fd.get('area') || '').trim();
    const comment = [unitLabel, area ? 'Желаемая площадь: ' + area + ' м²' : '', String(fd.get('comment') || '').trim()]
      .filter(Boolean).join('\n');

    try {
      if (!key.current) key.current = crypto.randomUUID();
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          ...Object.fromEntries(fd), contact: callback ? phone : contact,
          comment, purpose, consent: fd.get('consent') === 'on', requestId: key.current, source: location.pathname,
        }),
      });
      const data = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
      if (response.ok && data?.ok === true) {
        track('form_success', {objectId: selectedObject, dealType, source: location.pathname});
        setStatus(successMessage);
        key.current = '';
      } else {
        track('form_error', {objectId: selectedObject, dealType});
        setStatus(data?.error === 'integration_not_configured' || !data
          ? 'Приём заявок ещё не подключён. Ваши данные не отправлены.'
          : 'Не удалось передать заявку. Попробуйте ещё раз позже.');
      }
    } catch {
      track('form_error', {objectId: selectedObject, dealType});
      setStatus('Связь недоступна. Попробуйте позже.');
    } finally {
      setBusy(false);
    }
  }
  const nameField = (
    <label>Как к вам обращаться <span className="optional">необязательно</span>
      <input autoComplete="given-name" name="name" maxLength={80}/>
    </label>
  );

  return (
    <>
      <button className={className} type="button" onClick={openForm}>{label}<span aria-hidden="true">↗</span></button>
      <dialog ref={ref} className={`inquiry-dialog ${styles.panel}`} aria-label={heading}
        onClick={event => {if (event.target === ref.current) ref.current.close()}}>
        <div className={styles.heading}>
          <h2>{heading}</h2>
          <button type="button" className={`dialog-close ${styles.close}`} onClick={() => ref.current?.close()} aria-label="Закрыть форму">×</button>
        </div>
        {process.env.NEXT_PUBLIC_PAGES_DEMO === 'true' ? (
          <p className="form-note" style={{padding: '20px 24px'}}>Демонстрационная версия. Приём заявок здесь отключён.</p>
        ) : testMode ? <TelegramTestInquiry/> : (
          <form onSubmit={submit}>
            {callback ? (
              <>
                <input type="hidden" name="object" value={selectedObject}/>
                <input type="hidden" name="format" value={selectedFormat}/>
                <input type="hidden" name="deal" value={deal}/>
                <label>Телефон
                  <input {...contactFeedback} type="tel" autoComplete="tel" name="contact" required maxLength={25} placeholder="+375 …"/>
                </label>
                {nameField}
              </>
            ) : (
              <>
                {unitLabel ? (
                  <div className={`unit-request ${styles.unit}`}>
                    <p>{unitLabel}</p>
                    <input type="hidden" name="object" value={selectedObject}/>
                    <input type="hidden" name="format" value={selectedFormat}/>
                  </div>
                ) : <details className="inquiry-object-picker" open={!object}>
                  <summary>{selectedObject ? selectedName + formatLabel + ' · изменить выбор' : 'Выбрать объект'}</summary>
                  <label>Интересующий объект
                    <select name="object" value={selectedObject} onChange={event => {
                      setSelectedObject(event.target.value);
                      setSelectedFormat('all');
                    }}>
                      <option value="">Помогите выбрать</option>
                      {properties.map(p => <option key={p.id} value={p.id}>{p.name} · {p.address}</option>)}
                    </select>
                  </label>
                  {selectedObject === 'siluet' ? (
                    <label>Тип помещения
                      <select name="format" value={selectedFormat} onChange={event => setSelectedFormat(event.target.value)}>
                        <option value="all">Торговля или офис</option>
                        <option value="retail">Торговое помещение</option>
                        <option value="office">Офис</option>
                      </select>
                    </label>
                  ) : <input type="hidden" name="format" value={selectedObject === 'kulman' ? 'building' : 'all'}/>}
                </details>}
                <label>Что рассматриваете
                  <select name="deal" defaultValue={deal}>
                    <option value="all">Покупка или аренда</option>
                    <option value="sale">Покупка</option>
                    <option value="rent">Аренда</option>
                  </select>
                </label>
                <label>Телефон или Telegram
                  <input {...contactFeedback} autoComplete="tel" name="contact" required maxLength={64} placeholder="+375 … или @username"/>
                </label>
                <details className="inquiry-extra">
                  <summary>Дополнительные параметры</summary>
                  <label>Желаемая площадь, м² <span className="optional">необязательно</span>
                    <input name="area" maxLength={40} placeholder="Например, 30–60"/>
                  </label>
                  {nameField}
                  <label>Ваша задача
                    <textarea name="comment" rows={2} maxLength={1200} defaultValue={contextComment} placeholder="Площадь, формат бизнеса, сроки"/>
                  </label>
                </details>
              </>
            )}
            <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
            <label className={`consent ${styles.agreement}`}>
              <input type="checkbox" name="consent" required/>
              <span>Я согласен с <Link href="/privacy/" onClick={() => ref.current?.close()}>условиями обработки данных</Link></span>
            </label>
            {!ready && (
              <p className="form-note" aria-live="polite">
                {ready === null ? 'Проверяем доступность формы…' : 'Приём заявок пока не подключён'}
              </p>
            )}
            <button disabled={busy || !ready} className="button" type="submit">
              {busy ? 'Отправляем…' : submitLabel}<span aria-hidden="true">↗</span>
            </button>
            <p id={statusId} role="status" aria-live="polite" data-error={status !== successMessage}>{status}</p>
          </form>
        )}
      </dialog>
    </>
  );
}
