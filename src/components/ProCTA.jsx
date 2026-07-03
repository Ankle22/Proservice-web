import { ChevronRight } from 'lucide-react';
import { AppLink } from './AppLink';

export default function ProCTA() {
  return (
    <section className="pro-cta" id="devenir-pro">
      <div className="container pro-cta__inner">
        <div className="pro-cta__text">
          <h2>Vous êtes professionnel ?</h2>
          <p>Rejoignez ProService et développez votre activité</p>
        </div>
        <AppLink to="/devenir-professionnel" className="btn btn--outline btn--lg pro-cta__btn pro-cta__btn--light">
          Devenir professionnel
          <ChevronRight size={20} />
        </AppLink>
      </div>
    </section>
  );
}
