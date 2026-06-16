import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../constants/faq';

export default function HelpPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="page page--help">
      <div className="container container--narrow">
        <div className="page__header">
          <h1>Aide & FAQ</h1>
          <p>Retrouvez les réponses aux questions les plus fréquentes</p>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item, index) => (
            <div
              key={item.q}
              className={`faq-item ${openIndex === index ? 'faq-item--open' : ''}`}
            >
              <button
                type="button"
                className="faq-item__question"
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                aria-expanded={openIndex === index}
              >
                {item.q}
                <ChevronDown size={20} />
              </button>
              {openIndex === index && (
                <p className="faq-item__answer">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
