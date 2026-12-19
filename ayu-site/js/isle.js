import { initAwardStack } from './award-stack.js?v=collection1';
import { initProjectDeck } from './project-deck.js?v=folio1';
import { initChapterReveal, initTitleReveal } from './chapter-reveal.js';
import { initFlight } from './flight.js?v=notice1';
import { initLoading } from './loading.js?v=issued17';
import { initMapInteractions } from './map-interactions.js?v=bounce4';
import { initNavigation } from './navigation.js';
import { initProfileCard } from './profile-card.js';
import { initPersonality } from './personality.js';

import { initPostOffice } from './post-office.js?v=isle2';

initPostOffice();
initNavigation();
initChapterReveal();
initTitleReveal();
initMapInteractions();
initProfileCard();
initPersonality();
initProjectDeck();
initAwardStack();

const startFlight = initFlight();
initLoading(startFlight);
