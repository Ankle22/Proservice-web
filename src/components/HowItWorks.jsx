import { Search, Users, CalendarCheck, PartyPopper } from 'lucide-react';

const STEPS = [
  {
    icon: Search,
    number: '01',
    title: 'Recherchez',
    description: 'Indiquez votre besoin et votre localisation.',
  },
  {
    icon: Users,
    number: '02',
    title: 'Choisissez',
    description: 'Comparez les profils et les avis des professionnels.',
  },
  {
    icon: CalendarCheck,
    number: '03',
    title: 'Réservez',
    description: 'Sélectionnez un créneau qui vous convient.',
  },
  {
    icon: PartyPopper,
    number: '04',
    title: 'Profitez',
    description: 'Bénéficiez d\'un service de qualité en toute sérénité.',
  },
];

export default function HowItWorks() {
  return (
    <section className="how-it-works" id="comment-ca-marche">
      <div className="container">
        <h2 className="section-title">Comment ça marche ?</h2>
        <div className="steps">
          {STEPS.map((step, index) => (
            <div key={step.title} className="step">
              {index < STEPS.length - 1 && <div className="step__line" aria-hidden="true" />}
              <div className="step__icon-wrap">
                <step.icon size={28} />
              </div>
              <span className="step__number">{step.number}</span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
