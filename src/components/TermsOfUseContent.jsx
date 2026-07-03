import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  COUNTRY,
} from '../constants/locale';

export default function TermsOfUseContent() {
  return (
    <div className="terms-content">
      <p className="terms-content__updated">Dernière mise à jour : 17 juin 2026</p>

      <section>
        <h3>Préambule</h3>
        <p>
          Les présentes Conditions Générales d&apos;Utilisation (ci-après les «&nbsp;CGU&nbsp;»)
          encadrent l&apos;accès et l&apos;utilisation du site internet, des applications mobiles et
          de l&apos;ensemble des services numériques édités sous la marque ProService (ci-après
          la «&nbsp;Plateforme&nbsp;»), accessibles notamment depuis le territoire de la
          République du {COUNTRY}.
        </p>
        <p>
          ProService est une plateforme de mise en relation entre des particuliers ou entreprises
          recherchant des prestations de services à domicile (ci-après les «&nbsp;Clients&nbsp;»)
          et des prestataires indépendants ou entreprises de services (ci-après les
          «&nbsp;Professionnels&nbsp;»).
        </p>
        <p>
          <strong>
            ProService n&apos;est ni prestataire des services proposés, ni employeur des
            Professionnels, ni mandataire de l&apos;une ou l&apos;autre des parties.
          </strong>{' '}
          Elle agit exclusivement en qualité d&apos;intermédiaire technique et d&apos;hébergeur
          de contenus au sens des usages du commerce électronique.
        </p>
      </section>

      <section>
        <h3>Article 1 — Définitions</h3>
        <p>Au sens des présentes CGU&nbsp;:</p>
        <ul>
          <li>
            <strong>«&nbsp;ProService&nbsp;»</strong> ou <strong>«&nbsp;l&apos;Éditeur&nbsp;»</strong>
            &nbsp;: l&apos;entité qui exploite la Plateforme, joignable à l&apos;adresse{' '}
            {CONTACT_EMAIL}, siège social&nbsp;: {CONTACT_ADDRESS}.
          </li>
          <li>
            <strong>«&nbsp;Utilisateur&nbsp;»</strong>&nbsp;: toute personne physique ou morale
            accédant à la Plateforme, Client ou Professionnel.
          </li>
          <li>
            <strong>«&nbsp;Client&nbsp;»</strong>&nbsp;: Utilisateur publiant une demande ou
            réservant une prestation auprès d&apos;un Professionnel.
          </li>
          <li>
            <strong>«&nbsp;Professionnel&nbsp;»</strong>&nbsp;: Utilisateur proposant des
            prestations de services, à titre indépendant ou au nom d&apos;une entreprise, après
            inscription et validation de son dossier.
          </li>
          <li>
            <strong>«&nbsp;Prestation&nbsp;»</strong>&nbsp;: travaux, interventions, conseils ou
            services matériels ou immatériels réalisés par un Professionnel pour le compte d&apos;un
            Client, en dehors de toute relation contractuelle directe avec ProService.
          </li>
          <li>
            <strong>«&nbsp;Contenu Utilisateur&nbsp;»</strong>&nbsp;: toute information, texte,
            image, avis, devis, document ou donnée publié(e) ou transmis(e) par un Utilisateur sur
            la Plateforme.
          </li>
          <li>
            <strong>«&nbsp;Mode médiation&nbsp;»</strong>&nbsp;: mode de mise en relation dans
            lequel ProService assure un suivi du dossier sur la Plateforme et peut intervenir, de
            manière facultative, pour faciliter les échanges ou tenter une médiation en cas de
            différend entre Utilisateurs.
          </li>
          <li>
            <strong>«&nbsp;Mode accès direct&nbsp;»</strong>&nbsp;: mode de mise en relation dans
            lequel ProService se limite à transmettre les coordonnées ou à ouvrir un canal de contact
            entre Client et Professionnel, sans intervention dans la négociation, l&apos;exécution
            ni le paiement de la Prestation.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 2 — Objet et acceptation</h3>
        <p>
          Les CGU ont pour objet de définir les conditions d&apos;accès à la Plateforme et les
          droits et obligations des Utilisateurs. Elles ne régissent pas le contrat de Prestation
          conclu directement entre Client et Professionnel.
        </p>
        <p>
          L&apos;inscription, la création d&apos;un compte, la poursuite de la navigation ou
          l&apos;utilisation des fonctionnalités vaut acceptation pleine, entière et sans réserve
          des CGU en vigueur au moment de l&apos;utilisation.
        </p>
        <p>
          Si vous n&apos;acceptez pas les CGU, vous devez cesser immédiatement d&apos;utiliser la
          Plateforme.
        </p>
      </section>

      <section>
        <h3>Article 3 — Statut de ProService et absence de mandat</h3>
        <p>
          ProService fournit un service de mise en relation numérique permettant notamment la
          publication de demandes, la consultation de profils, l&apos;échange de messages, la
          transmission de devis, la planification d&apos;interventions et, le cas échéant, la
          facilitation technique de paiements.
        </p>
        <p>Il est expressément convenu que&nbsp;:</p>
        <ul>
          <li>
            ProService n&apos;intervient pas dans l&apos;exécution matérielle des Prestations et
            n&apos;en contrôle ni la méthode, ni le résultat&nbsp;;
          </li>
          <li>
            les Professionnels agissent en leur nom propre, sous leur entière responsabilité
            professionnelle, civile et, le cas échéant, pénale&nbsp;;
          </li>
          <li>
            aucune disposition des CGU ne saurait créer un lien de subordination, de
            représentation, de partenariat commercial, de co-entreprise ou de mandat entre
            ProService et un Utilisateur&nbsp;;
          </li>
          <li>
            ProService ne garantit pas l&apos;existence, la disponibilité, la solvabilité, la
            qualification réelle, l&apos;assurance ou la conformité réglementaire des
            Professionnels, au-delà des vérifications documentaires éventuellement réalisées dans
            le cadre du parcours KYC.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 4 — Inscription, compte et sécurité</h3>
        <ul>
          <li>
            L&apos;Utilisateur s&apos;engage à fournir des informations exactes, complètes et à jour.
            Toute fausse déclaration engage sa seule responsabilité.
          </li>
          <li>
            Les identifiants de connexion sont strictement personnels. Toute activité réalisée depuis
            un compte est réputée effectuée par son titulaire.
          </li>
          <li>
            Les Professionnels doivent compléter le parcours d&apos;inscription, fournir les pièces
            KYC demandées et, le cas échéant, souscrire un abonnement avant activation complète du
            compte.
          </li>
          <li>
            ProService se réserve le droit de refuser, suspendre ou supprimer tout compte, sans
            préavis ni indemnité, en cas de violation des CGU, de fraude, de comportement abusif,
            de risque pour la sécurité des Utilisateurs ou de l&apos;intégrité de la Plateforme.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 5 — Obligations des Clients</h3>
        <p>Le Client s&apos;engage à&nbsp;:</p>
        <ul>
          <li>
            formuler des demandes licites, sincères et correspondant à un besoin réel de
            Prestation&nbsp;;
          </li>
          <li>
            fournir au Professionnel les informations utiles à la bonne exécution de la
            Prestation&nbsp;;
          </li>
          <li>
            respecter les rendez-vous convenus et les conditions financières acceptées directement
            auprès du Professionnel&nbsp;;
          </li>
          <li>
            ne pas détourner la Plateforme pour conclure des transactions en vue de contourner les
            frais ou les règles applicables, lorsque ceux-ci sont prévus&nbsp;;
          </li>
          <li>
            publier des avis loyaux, fondés sur une expérience réelle, sans propos diffamatoires,
            injurieux, discriminatoires ou trompeurs.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 6 — Obligations des Professionnels</h3>
        <p>Le Professionnel déclare et garantit qu&apos;il&nbsp;:</p>
        <ul>
          <li>
            dispose de la capacité juridique et, le cas échéant, des autorisations administratives,
            licences, assurances et immatriculations requises pour exercer son activité au{' '}
            {COUNTRY}&nbsp;;
          </li>
          <li>
            exécute les Prestations conformément aux règles de l&apos;art, aux normes applicables
            et aux délais convenus avec le Client&nbsp;;
          </li>
          <li>
            établit seul ses tarifs, devis, conditions d&apos;annulation et factures, sauf
            fonctionnalité contraire explicitement affichée sur la Plateforme&nbsp;;
          </li>
          <li>
            demeure seul responsable de ses déclarations fiscales, sociales et réglementaires, ainsi
            que de la sécurité de ses équipes, outils et déplacements&nbsp;;
          </li>
          <li>
            maintient à jour son profil, ses disponibilités et les documents transmis dans le cadre
            du KYC.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 7 — Modes de mise en relation : médiation et accès direct</h3>
        <p>
          Lors de la publication d&apos;une demande ou de la prise de contact avec un
          Professionnel, le Client choisit l&apos;un des deux modes proposés sur la Plateforme.
          Ce choix détermine le niveau d&apos;intervention de ProService, sans modifier le fait que
          le contrat de Prestation reste conclu directement entre les Utilisateurs.
        </p>

        <p><strong>7.1 — Mode médiation ProService</strong></p>
        <ul>
          <li>
            La demande est traitée dans l&apos;espace ProService, avec suivi du dossier, historique
            des échanges et, le cas échéant, facilitation technique du paiement.
          </li>
          <li>
            En cas de différend (qualité, délai, paiement, annulation), ProService peut proposer une
            médiation amiable. Cette médiation est <strong>facultative, sans obligation de résultat</strong>{' '}
            et ne transforme pas ProService en partie au contrat de Prestation.
          </li>
          <li>
            La médiation vise uniquement à faciliter le dialogue entre Utilisateurs. ProService ne
            garantit ni la résolution du litige, ni le remboursement d&apos;une somme, ni
            l&apos;exécution forcée d&apos;une Prestation.
          </li>
          <li>
            Les frais, commissions ou conditions spécifiques au mode médiation, lorsqu&apos;ils
            existent, sont affichés avant validation de la demande.
          </li>
        </ul>

        <p><strong>7.2 — Mode accès direct</strong></p>
        <ul>
          <li>
            ProService transmet la demande ou les coordonnées nécessaires à la mise en relation,
            puis <strong>n&apos;intervient pas</strong> dans la négociation commerciale, les devis,
            la fixation des prix, l&apos;exécution de la Prestation ni le règlement entre les
            parties.
          </li>
          <li>
            Les échanges, rendez-vous, paiements et éventuels litiges relèvent exclusivement du
            Client et du Professionnel, en dehors du cadre de suivi de la Plateforme.
          </li>
          <li>
            ProService ne perçoit, sauf mention contraire explicite, aucune commission sur les
            transactions conclues en accès direct et n&apos;assure aucune médiation ni garantie
            financière sur ces Prestations.
          </li>
          <li>
            Le Client reconnaît qu&apos;en choisissant l&apos;accès direct, il renonce à
            l&apos;accompagnement et à la médiation ProService pour la mission concernée.
          </li>
        </ul>

        <p><strong>7.3 — Dispositions communes</strong></p>
        <ul>
          <li>
            Le mode choisi est indiqué sur la demande et peut être consulté par les Utilisateurs
            concernés.
          </li>
          <li>
            Il est interdit de sélectionner un mode dans le seul but de contourner les règles,
            frais ou dispositifs de sécurité applicables à l&apos;autre mode.
          </li>
          <li>
            Le passage d&apos;une relation initialement ouverte en mode médiation vers un règlement
            intégral hors Plateforme, ou inversement, ne dégage pas les Utilisateurs de leurs
            obligations légales ni de la responsabilité de ProService telle que définie aux
            présentes CGU.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 8 — Contrat de Prestation entre Utilisateurs</h3>
        <p>
          Toute Prestation fait l&apos;objet d&apos;un contrat conclu directement entre le Client et
          le Professionnel. ProService n&apos;est pas partie à ce contrat et n&apos;en négocie ni
          n&apos;exécute les termes.
        </p>
        <p>
          Les litiges relatifs à la qualité, au prix, aux délais, aux dommages matériels ou corporels,
          aux garanties, aux remboursements ou à l&apos;annulation d&apos;une Prestation doivent
          être réglés en priorité entre le Client et le Professionnel concernés.
        </p>
        <p>
          En <strong>mode accès direct</strong>, ProService n&apos;est jamais tenue d&apos;intervenir
          dans ces litiges. En <strong>mode médiation</strong>, toute intervention de ProService
          reste facultative et ne saurait engager sa responsabilité au-delà des limites prévues à
          l&apos;article 13 des présentes CGU.
        </p>
      </section>

      <section>
        <h3>Article 9 — Parcours KYC et absence de certification</h3>
        <p>
          Le parcours KYC (Know Your Customer) vise uniquement à vérifier l&apos;identité et
          certains documents administratifs transmis par le Professionnel, dans la limite des
          moyens techniques disponibles.
        </p>
        <p>
          La validation d&apos;un dossier KYC ou l&apos;affichage d&apos;un badge, d&apos;une note
          ou d&apos;un statut sur la Plateforme ne constitue ni une certification officielle, ni
          une garantie de compétence, ni une assurance de résultat, ni une recommandation
          professionnelle au sens réglementaire.
        </p>
        <p>
          Le Client demeure seul juge du choix du Professionnel et est invité à vérifier, avant
          toute Prestation, les assurances, références et habilitations qu&apos;il estime
          nécessaires.
        </p>
      </section>

      <section>
        <h3>Article 10 — Paiements et abonnements</h3>
        <p>
          Lorsque la Plateforme propose des fonctionnalités de paiement (notamment via Mobile Money,
          Orange Money ou tout autre prestataire tiers), ProService agit en qualité
          d&apos;intermédiaire technique de collecte ou de routage des flux, sans qualité
          d&apos;établissement de crédit, d&apos;établissement de monnaie électronique ou
          d&apos;institution financière.
        </p>
        <ul>
          <li>
            Les fonctionnalités de paiement via la Plateforme s&apos;appliquent en principe au{' '}
            <strong>mode médiation</strong>. En <strong>mode accès direct</strong>, le règlement
            s&apos;effectue hors Plateforme, sous la seule responsabilité des Utilisateurs.
          </li>
          <li>
            Les tarifs d&apos;abonnement professionnel et les commissions éventuelles sont indiqués
            avant validation.
          </li>
          <li>
            Sauf disposition légale impérative ou mention contraire explicite, les sommes versées
            au titre d&apos;un abonnement ou d&apos;un service numérique de ProService ne sont pas
            remboursables une fois le service activé.
          </li>
          <li>
            Les contestations relatives au paiement d&apos;une Prestation entre Client et
            Professionnel relèvent prioritairement de leur relation contractuelle directe.
          </li>
          <li>
            ProService ne saurait être tenue responsable des défaillances, retards ou indisponibilités
            imputables aux opérateurs de paiement tiers.
          </li>
        </ul>
      </section>

      <section>
        <h3>Article 11 — Contenus, avis et modération</h3>
        <p>
          L&apos;Utilisateur est seul responsable des Contenus Utilisateur qu&apos;il publie. Il
          garantit disposer des droits nécessaires sur ces contenus et qu&apos;ils ne portent pas
          atteinte aux droits de tiers ni aux lois en vigueur.
        </p>
        <p>
          ProService se réserve le droit de retirer, modérer, restreindre l&apos;accès ou signaler
          tout contenu manifestement illicite, frauduleux ou contraire aux CGU, sans obligation
          générale de surveillance préalable.
        </p>
        <p>
          Les avis et notes publiés reflètent l&apos;opinion subjective des Utilisateurs. Ils
          n&apos;engagent pas la responsabilité de ProService quant à leur exactitude.
        </p>
      </section>

      <section>
        <h3>Article 12 — Propriété intellectuelle</h3>
        <p>
          La Plateforme, sa structure, ses logiciels, bases de données, marques, logos, textes,
          graphismes et éléments visuels sont protégés et demeurent la propriété exclusive de
          ProService ou de ses concédants.
        </p>
        <p>
          Toute reproduction, extraction, ingénierie inverse ou exploitation non autorisée est
          interdite. L&apos;Utilisateur concède à ProService une licence non exclusive, mondiale et
          gratuite d&apos;utilisation de ses Contenus Utilisateur, pour les seules finalités de
          fonctionnement, promotion et sécurisation de la Plateforme.
        </p>
      </section>

      <section>
        <h3>Article 13 — Limitation de responsabilité</h3>
        <p>
          Dans les limites autorisées par la loi applicable, la responsabilité de ProService est
          strictement limitée à l&apos;exécution de ses obligations d&apos;intermédiaire technique.
        </p>
        <p>ProService ne pourra en aucun cas être tenue responsable&nbsp;:</p>
        <ul>
          <li>
            de l&apos;inexécution, de la mauvaise exécution, des retards, des vices, des
            dommages, des accidents, des vols, des pertes financières ou de toute autre
            conséquence liée à une Prestation&nbsp;;
          </li>
          <li>
            des actes, omissions, déclarations, prix pratiqués ou engagements pris par un Client ou
            un Professionnel&nbsp;;
          </li>
          <li>
            des litiges, réclamations, actions en responsabilité ou demandes d&apos;indemnisation
            entre Utilisateurs&nbsp;;
          </li>
          <li>
            de l&apos;adéquation d&apos;un Professionnel à un besoin particulier du Client&nbsp;;
          </li>
          <li>
            des dommages indirects, immatériels, pertes de chance, pertes de données, pertes
            d&apos;exploitation ou manque à gagner&nbsp;;
          </li>
          <li>
            des interruptions, bugs, cyberattaques, indisponibilités temporaires ou dysfonctionnements
            résultant de la maintenance, de cas de force majeure ou de services tiers.
          </li>
        </ul>
        <p>
          Si, nonobstant ce qui précède, la responsabilité de ProService devait être retenue, le
          montant total cumulé des indemnisations dues par ProService à un Utilisateur, toutes
          causes confondues sur une période de douze (12) mois, sera plafonné au montant des sommes
          effectivement versées par cet Utilisateur à ProService au titre des services numériques de
          la Plateforme sur la même période, à l&apos;exclusion des sommes liées aux Prestations
          réglées directement entre Utilisateurs.
        </p>
      </section>

      <section>
        <h3>Article 14 — Garantie et indemnisation par l&apos;Utilisateur</h3>
        <p>
          L&apos;Utilisateur s&apos;engage à garantir et indemniser ProService, ses dirigeants,
          employés, partenaires et prestataires contre toute réclamation, poursuite, amende,
          dommage, frais ou dépense (y compris honoraires d&apos;avocat raisonnables) résultant
          de&nbsp;:
        </p>
        <ul>
          <li>sa violation des CGU ou de la loi&nbsp;;</li>
          <li>ses Contenus Utilisateur&nbsp;;</li>
          <li>l&apos;exécution ou la non-exécution d&apos;une Prestation à laquelle il participe&nbsp;;</li>
          <li>la violation des droits d&apos;un tiers.</li>
        </ul>
      </section>

      <section>
        <h3>Article 15 — Disponibilité, évolution et force majeure</h3>
        <p>
          ProService met en œuvre des moyens raisonnables pour assurer l&apos;accès à la Plateforme,
          sans garantie d&apos;accessibilité permanente ni d&apos;absence d&apos;erreur.
        </p>
        <p>
          ProService peut modifier, suspendre ou interrompre tout ou partie des services, notamment
          pour maintenance, sécurité, conformité réglementaire ou évolution fonctionnelle.
        </p>
        <p>
          Aucune des parties ne sera responsable d&apos;un manquement dû à un événement de force
          majeure au sens de la loi camerounaise (catastrophe naturelle, guerre, émeute, panne
          généralisée de réseau, décision administrative, etc.).
        </p>
      </section>

      <section>
        <h3>Article 16 — Données personnelles</h3>
        <p>
          Le traitement des données personnelles est décrit dans la politique de confidentialité de
          ProService. L&apos;Utilisateur est informé de ses droits d&apos;accès, de rectification,
          d&apos;opposition et de suppression, exerçables à l&apos;adresse {CONTACT_EMAIL}.
        </p>
      </section>

      <section>
        <h3>Article 17 — Durée, résiliation et sanctions</h3>
        <p>
          Les CGU sont conclues pour une durée indéterminée à compter de leur acceptation.
          L&apos;Utilisateur peut demander la suppression de son compte à tout moment, sous réserve
          des obligations légales de conservation.
        </p>
        <p>
          En cas de manquement grave ou répété, ProService pourra résilier l&apos;accès à la
          Plateforme sans préjudice de tout autre recours.
        </p>
      </section>

      <section>
        <h3>Article 18 — Modification des CGU</h3>
        <p>
          ProService peut modifier les CGU à tout moment. Les Utilisateurs seront informés des
          modifications substantielles par tout moyen approprié (notification sur la Plateforme,
          courriel, etc.). La poursuite de l&apos;utilisation après entrée en vigueur des nouvelles
          CGU vaut acceptation de celles-ci.
        </p>
      </section>

      <section>
        <h3>Article 19 — Droit applicable et règlement des litiges</h3>
        <p>
          Les CGU sont régies par le droit de la République du {COUNTRY}, sans égard aux règles de
          conflit de lois.
        </p>
        <p>
          En cas de différend relatif à l&apos;interprétation ou à l&apos;exécution des CGU entre un
          Utilisateur et ProService, les parties s&apos;efforceront de trouver une solution amiable
          dans un délai de trente (30) jours à compter de la notification écrite du litige à{' '}
          {CONTACT_EMAIL}.
        </p>
        <p>
          À défaut d&apos;accord amiable, compétence exclusive est attribuée aux juridictions
          territorialement compétentes du ressort du siège social de ProService, sous réserve
          d&apos;une disposition légale impérative contraire.
        </p>
      </section>

      <section>
        <h3>Article 20 — Contact</h3>
        <p>
          Pour toute question relative aux présentes CGU, vous pouvez contacter ProService à
          l&apos;adresse {CONTACT_EMAIL}.
        </p>
      </section>

      <p className="terms-content__notice">
        Document contractuel opposable entre ProService et les Utilisateurs de la Plateforme.
        En cas de contradiction entre une information marketing et les présentes CGU, ces
        dernières prévalent.
      </p>
    </div>
  );
}
