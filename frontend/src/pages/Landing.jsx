import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Flash from '../components/Flash.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import Gym3D from '../components/Gym3D.jsx';

const FEATURES = [
  { icon: 'fa-dumbbell', title: 'Équipements Premium', text: 'Machines de dernière génération, entretenues régulièrement pour des entraînements optimaux.' },
  { icon: 'fa-calendar-check', title: 'Cours Collectifs', text: 'Yoga, Zumba, Boxe, Cardio... Plus de 50 cours par semaine animés par des coachs certifiés.' },
  { icon: 'fa-user-tie', title: 'Coaching Personnalisé', text: 'Des programmes sur mesure adaptés à vos objectifs : perte de poids, prise de masse, endurance.' },
  { icon: 'fa-chart-line', title: 'Suivi de Progression', text: 'Tableau de bord personnel pour suivre vos séances, vos inscriptions et votre évolution.' },
  { icon: 'fa-clock', title: 'Accès Flexible', text: "Ouvert 7j/7, avec différentes formules d'abonnement adaptées à votre rythme de vie." },
  { icon: 'fa-shield-halved', title: 'Espace Sécurisé', text: 'Vestiaires modernes, casiers sécurisés et personnel de sécurité disponible en permanence.' },
];

const PLANS = [
  { name: 'Mensuel Basic', price: '70', cents: '000', period: '1 mois', features: ['Accès salle de sport', 'Vestiaires & casiers', 'Espace cardio'], featured: false },
  { name: 'Mensuel Premium', price: '180', cents: '000', period: '3 mois', features: ['Accès illimité', 'Cours collectifs inclus', 'Coaching de groupe', 'Application mobile'], featured: false },
  { name: 'Mensuel Platinum', price: '300', cents: '000', period: '6 mois', features: ['Accès illimité', 'Cours collectifs inclus', 'Coaching de groupe', 'Application mobile'], featured: false },
  { name: 'Annuel VIP', price: '550', cents: '000', period: '1 an', features: ['Accès illimité 1 an', 'Coach personnel inclus', 'Accès spa & sauna', 'Bilan de forme offert'], featured: true },
];

const GALLERY = [
  { src: '/images/bench-press.svg', title: 'Espace Musculation', text: 'Bancs, barres Olympic et charges séparées' },
  { src: '/images/dumbbells.svg', title: 'Haltères', text: 'Du 2,5 kg au 30 kg, par paires' },
  { src: '/images/barbell.svg', title: 'Barres & Disques', text: 'Disques bumper jusqu’à 25 kg' },
  { src: '/images/cable-machine.svg', title: 'Machine à Poulies', text: 'Tirages, curls et étirements assistés' },
  { src: '/images/treadmill.svg', title: 'Espace Cardio', text: 'Tapis de course, rameurs et vélos' },
  { src: '/images/functional-zone.svg', title: 'Zone Fonctionnelle', text: 'Kettlebells, cordes et balles de medicine' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

function PlanCard({ plan, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4, delay }}
      whileHover={{ y: -6 }}
      className={`relative card text-center !p-8 ${plan.featured ? 'border-primary shadow-glow bg-primary/[0.06]' : ''}`}>
      {plan.featured && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-black text-xs font-bold uppercase tracking-wider px-4 py-1 rounded-full">
          Populaire
        </div>
      )}
      <div className="font-display text-2xl tracking-wide mb-3">{plan.name}</div>
      <div className="font-display text-primary leading-none">
        <sup className="text-lg align-top mr-1">DT</sup>
        <span className="text-6xl">{plan.price}</span>
        <span className="text-2xl">.{plan.cents}</span>
      </div>
      <div className="text-text-muted text-xs mt-2 mb-6">{plan.period}</div>
      <ul className="space-y-2.5 text-left mb-8">
        {plan.features.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-sm text-text-muted">
            <i className="fa-solid fa-check text-primary text-xs" /> {f}
          </li>
        ))}
      </ul>
      <Link to="/signup" className={`btn w-full justify-center ${plan.featured ? 'btn-primary' : 'btn-outline'}`}>Choisir</Link>
    </motion.div>
  );
}

export default function Landing() {
  const { enterAsVisitor } = useAuth();

  const enterVisitorMode = () => {
    enterAsVisitor();
  };

  return (
    <div className="min-h-screen overflow-hidden">
      <Flash />
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-[1000] h-[70px] flex items-center justify-between px-6 md:px-10
                       bg-ink/85 backdrop-blur-xl border-b border-ink-border">
        <img src="/irongym-logo.png" alt="IronGym" className="h-11 object-contain" />
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm text-text-muted hover:text-text transition-colors">Fonctionnalités</a>
          <a href="#galerie" className="text-sm text-text-muted hover:text-text transition-colors">La salle</a>
          <a href="#plans" className="text-sm text-text-muted hover:text-text transition-colors">Tarifs</a>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/cours" onClick={enterVisitorMode} className="btn btn-outline btn-sm"><i className="fa-solid fa-eye" /> Visiteur</Link>
          <Link to="/login" className="btn btn-outline btn-sm">Se connecter</Link>
          <Link to="/signup" className="btn btn-primary btn-sm"><i className="fa-solid fa-fire" /> Rejoindre</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24">
        <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="font-display text-[26vw] leading-none text-white/[0.025] whitespace-nowrap">GYM</span>
        </div>

        <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp}
          className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-8">
          <i className="fa-solid fa-fire" /> N°1 des salles de sport en Tunisie
        </motion.div>

        <motion.h1 initial="hidden" animate="show" custom={1} variants={fadeUp}
          className="relative z-10 font-display text-6xl sm:text-7xl md:text-8xl tracking-wide leading-[0.95] max-w-4xl">
          WELCOME<br />TO <span className="text-primary drop-shadow-[0_0_40px_rgba(131,255,43,0.35)]">GOTHAM CITY</span>
        </motion.h1>

        <motion.p initial="hidden" animate="show" custom={2} variants={fadeUp}
          className="relative z-10 text-text-muted max-w-xl mt-7 text-base md:text-lg leading-relaxed">
          Rejoignez IronGym et transformez votre corps. Cours collectifs, coaching personnalisé, équipements premium —
          tout ce qu'il vous faut pour atteindre vos objectifs.
          <br />Plus d'informations : +216 58 024 215
        </motion.p>

        <motion.div initial="hidden" animate="show" custom={3} variants={fadeUp} className="relative z-10 flex flex-wrap gap-4 justify-center mt-10">
          <Link to="/signup" className="btn btn-primary !px-8 !py-3.5 !text-base">
            <i className="fa-solid fa-dumbbell" /> Commencer maintenant
          </Link>
          <Link to="/equipements" onClick={enterVisitorMode} className="btn btn-outline !px-8 !py-3.5 !text-base">
            <i className="fa-solid fa-eye" /> Voir les équipements
          </Link>
          <a href="#features" className="btn btn-outline !px-8 !py-3.5 !text-base">En savoir plus</a>
        </motion.div>

        <motion.div initial="hidden" animate="show" custom={4} variants={fadeUp}
          className="relative z-10 flex gap-12 md:gap-20 mt-20">
          {[['500+', 'Membres'], ['15+', 'Coachs'], ['50+', 'Cours / semaine']].map(([num, label]) => (
            <div key={label} className="text-center">
              <div className="font-display text-4xl md:text-5xl text-primary">{num}</div>
              <div className="text-xs md:text-sm text-text-muted mt-1 uppercase tracking-wide">{label}</div>
            </div>
          ))}
        </motion.div>
      </section>
      <Gym3D />

      {/* FEATURES */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-28">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }} className="text-center mb-16">
          <div className="page-title text-4xl md:text-5xl">POURQUOI CHOISIR <span>IronGym</span> ?</div>
          <p className="text-text-muted mt-3">Tout ce dont vous avez besoin pour atteindre vos objectifs fitness</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
              whileHover={{ y: -6, borderColor: '#83ff2b' }} className="card">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center text-xl mb-5">
                <i className={`fa-solid ${f.icon}`} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* GALLERY */}
      <section id="galerie" className="max-w-6xl mx-auto px-6 pb-28">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }} className="text-center mb-16">
          <div className="page-title text-4xl md:text-5xl">LA <span>Salle</span> en images</div>
          <p className="text-text-muted mt-3">Matériel professionnel et espaces équipés pour chaque objectif</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GALLERY.map((g, i) => {
            const big = i === 0;
            const wide = i >= GALLERY.length - 2;
            return (
              <motion.div key={g.title}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4, delay: (i % 2) * 0.08 }}
                whileHover={{ y: -6, borderColor: '#83ff2b' }}
                className={`group relative overflow-hidden rounded-2xl border border-ink-border bg-ink-card shadow-card transition-colors ${big ? 'sm:col-span-2 sm:row-span-2' : ''} ${wide ? 'sm:col-span-2' : ''}`}>
                <img src={g.src} alt={g.title} loading="lazy"
                  className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${big ? 'h-64 sm:h-[408px]' : 'h-48'}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-90 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <div className="font-display text-lg tracking-wide text-white">{g.title}</div>
                  <div className="text-xs text-white/70 mt-1">{g.text}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* PLANS */}
      <section id="plans" className="max-w-6xl mx-auto px-6 py-28 bg-gradient-to-b from-transparent via-primary/[0.03] to-transparent">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.5 }} className="text-center mb-16">
          <div className="page-title text-4xl md:text-5xl">NOS <span>FORMULES</span></div>
          <p className="text-text-muted mt-3">Choisissez l'abonnement qui vous correspond</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {PLANS.filter((p) => !p.featured).map((p, i) => (
            <PlanCard key={p.name} plan={p} delay={i * 0.1} />
          ))}
        </div>
        <div className="flex justify-center mt-9">
          {PLANS.filter((p) => p.featured).map((p) => (
            <div key={p.name} className="w-full md:w-[calc(33.333%-1.167rem)]">
              <PlanCard plan={p} delay={0.3} />
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-24 px-6 bg-gradient-to-br from-primary/10 to-primary/[0.03]">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
          <div className="font-display text-4xl md:text-5xl tracking-wide mb-4">PRÊT À TRANSFORMER VOTRE VIE ?</div>
          <p className="text-text-muted text-lg mb-9">Rejoignez plus de 500 membres qui font confiance à IronGym</p>
          <Link to="/signup" className="btn btn-primary !text-lg !px-12 !py-4">
            <i className="fa-solid fa-fire" /> Créer mon compte gratuitement
          </Link>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-ink-border px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-text-muted text-sm">
        <img src="/irongym-logo.png" alt="IronGym" className="h-9 object-contain" />
        <div>&copy; {new Date().getFullYear()} IronGym — Tous droits réservés</div>
        <div className="flex gap-4 text-lg">
          <a href="https://www.facebook.com/profile.php?id=61580827873213" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors"><i className="fa-brands fa-facebook" /></a>
          <a href="https://www.instagram.com/iron_gym_nj/" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors"><i className="fa-brands fa-instagram" /></a>
          <a href="https://www.tiktok.com/@d_i_b_oo" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors"><i className="fa-brands fa-tiktok" /></a>
        </div>
      </footer>
    </div>
  );
}
