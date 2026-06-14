import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Send, 
  ArrowLeft, 
  RotateCcw, 
  BookOpen, 
  Compass, 
  HelpCircle,
  Hash,
  Sparkles,
  ChevronDown,
  X
} from 'lucide-react';
import { RUNES_DATA } from './data/runes';
import { Rune, ReadingState } from './types';

export default function App() {
  const [state, setState] = useState<ReadingState>({
    screen: 'home',
    intention: '',
    selectedRune: null,
    isReversed: false,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [activeTab, setActiveTab] = useState<'reading' | 'about'>('reading');
  const [expandedInfo, setExpandedInfo] = useState<string | null>(null);

  // Filtered runes for Flor's lookup
  const filteredRunes = useMemo(() => {
    return RUNES_DATA.filter(rune => {
      const query = searchQuery.toLowerCase().trim();
      if (!query) return true;
      return (
        rune.nombre.toLowerCase().includes(query) ||
        rune.simbolo.includes(query) ||
        rune.derecha.significado.toLowerCase().includes(query) ||
        (rune.invertida && rune.invertida.significado.toLowerCase().includes(query))
      );
    });
  }, [searchQuery]);

  // Handle restarting query
  const handleReset = () => {
    setState({
      screen: 'home',
      intention: '',
      selectedRune: null,
      isReversed: false,
    });
    setSearchQuery('');
    setClientPhone('');
  };

  // Quick preset template query suggestions to assist clients
  const intentionPresets = [
    "¿Qué debo comprender de mi situación actual?",
    "Guía sobre mis relaciones y vínculos afectivos.",
    "Orientación sobre mi camino profesional y finanzas.",
    "¿Cuál es el aprendizaje oculto en este obstáculo?",
    "Claridad ante una decisión importante que debo tomar."
  ];

  // Draw a random rune directly from app
  const handleRandomDraw = () => {
    const randomIndex = Math.floor(Math.random() * RUNES_DATA.length);
    const drawn = RUNES_DATA[randomIndex];
    // Check if invertible, if so, randomly set reversed representation (50% chance)
    const canInvert = !!drawn.invertida;
    const isReversed = canInvert ? Math.random() > 0.5 : false;

    setState(prev => ({
      ...prev,
      selectedRune: drawn,
      isReversed: isReversed,
      screen: 'result'
    }));
  };

  // Finalize selected rune lookup
  const handleConfirmRune = (rune: Rune, reversed: boolean) => {
    setState(prev => ({
      ...prev,
      selectedRune: rune,
      isReversed: reversed,
      screen: 'result'
    }));
  };

  // WhatsApp share generator
  const handleShareWhatsApp = () => {
    if (!state.selectedRune) return;
    const rune = state.selectedRune;
    const detail = state.isReversed ? rune.invertida || rune.derecha : rune.derecha;
    const orientationText = state.isReversed ? 'INVERTIDA 🟠' : 'DERECHA 🟢';
    
    let text = `🌿 *ORÁCULO DE RUNAS NÓRDICAS* 🌿\n`;
    text += `_Consulta facilitada por Flori Le Mat — Terapeuta Holística_\n\n`;
    
    if (state.intention.trim()) {
      text += `🎯 *Intención:* "${state.intention.trim()}"\n\n`;
    }
    
    text += `🔮 *Runa:* ${rune.nombre.toUpperCase()} (${orientationText})\n`;
    text += `✨ *Símbolo:* [ ${rune.simbolo} ]\n`;
    if (rune.nota) {
      text += `💡 _${rune.nota}_\n`;
    }
    text += `\n`;
    text += `📜 *Significado:* ${detail.significado}\n\n`;
    text += `🌱 *Guía Interna:* ${detail.guiaInterna}\n\n`;
    text += `🌍 *Situación Externa:* ${detail.situacionExterna}\n\n`;
    text += `🌸 _Espacio de Armonía & Autoconocimiento_\n`;
    text += `https://florilemat.netlify.app/`;

    const encodedText = encodeURIComponent(text);
    const cleanPhone = clientPhone.replace(/\D/g, '');
    
    let url = '';
    if (cleanPhone) {
      url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    } else {
      url = `https://api.whatsapp.com/send?text=${encodedText}`;
    }
    
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col selection:bg-gold/20 selection:text-green-dark">
      {/* GLOBAL HEADER/BRANDING - Keeps it highly professional, clean, and elegant */}
      <header className="border-b border-border-warm bg-cream py-6 px-4 md:px-8">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <span className="font-serif tracking-[0.2em] text-[10px] md:text-xs text-gold uppercase block mb-1">
              Espacio Terapéutico Holístico
            </span>
            <h1 className="font-serif text-2xl md:text-3xl text-green-dark font-medium tracking-wide">
              Flori Le Mat
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('reading')}
              className={`font-serif text-sm tracking-wide transition-all py-1 px-2 border-b-2 ${
                activeTab === 'reading' && state.screen === 'home'
                  ? 'border-green-dark text-green-dark font-semibold'
                  : 'border-transparent text-charcoal/60 hover:text-charcoal'
              }`}
              id="tab-reading"
            >
              Oráculo
            </button>
            <button
              onClick={() => {
                setActiveTab('about');
                // Temporarily go back to home screen block to read info
                setState(prev => ({ ...prev, screen: 'home' }));
              }}
              className={`font-serif text-sm tracking-wide transition-all py-1 px-2 border-b-2 ${
                activeTab === 'about'
                  ? 'border-green-dark text-green-dark font-semibold'
                  : 'border-transparent text-charcoal/60 hover:text-charcoal'
              }`}
              id="tab-about"
            >
              Sabiduría Rúnica
            </button>
          </div>
        </div>
      </header>

      {/* CORE CONTENT LAYOUT AREA */}
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-3xl bg-cream">
          <AnimatePresence mode="wait">
            {activeTab === 'about' ? (
              <motion.div
                key="about-tab-section"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                {/* Wisdom Center page */}
                <div className="text-center max-w-xl mx-auto">
                  <span className="text-xs tracking-widest text-gold uppercase font-semibold">El saber del Norte</span>
                  <h2 className="font-serif text-3xl text-green-dark mt-1 mb-3">La Sabiduría de las Runas</h2>
                  <p className="text-sm text-charcoal/80 leading-relaxed">
                    Las Runas de Odín son un elemento sagrado de sabiduría arquetípica. Nos ayudan a sintonizar con nuestro estado interno real, abriendo canales profundos para comprender el presente y tomar decisiones con asertividad.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div className="border border-border-warm bg-[#fdfcfa]/60 p-6 rounded-lg space-y-3">
                    <div className="flex items-center gap-2 text-green-dark font-serif text-lg font-medium">
                      <BookOpen className="w-5 h-5 text-gold" />
                      <h3>Historia y Tradición</h3>
                    </div>
                    <p className="text-xs text-charcoal/80 leading-relaxed">
                      Símbolos sagrados que datan de hace aproximadamente 10.000 años. Le fueron entregados al Gran Odín como un mapa canalizador de fuerzas universales. Utilizados tradicionalmente para discernir corrientes energéticas fundamentales y expandir la visión del porvenir.
                    </p>
                  </div>

                  <div className="border border-border-warm bg-[#fdfcfa]/60 p-6 rounded-lg space-y-3">
                    <div className="flex items-center gap-2 text-green-dark font-serif text-lg font-medium">
                      <Compass className="w-5 h-5 text-gold" />
                      <h3>Sintonía de Consulta</h3>
                    </div>
                    <p className="text-xs text-charcoal/80 leading-relaxed">
                      Para conectar, serene su respiración, disuelva pensamientos ruidosos y formule una intención pura. El magnetismo de su energía personal atraerá el arquetipo exacto que necesita sanar o expandir en su camino.
                    </p>
                  </div>
                </div>

                <div className="p-6 border border-border-warm rounded-lg bg-[#fdfcfa]/60">
                  <h3 className="font-serif text-lg text-green-dark mb-4 text-center">Tipos de Tiradas y Lecturas</h3>
                  <div className="space-y-4">
                    <div className="border-b border-border-warm/60 pb-3">
                      <h4 className="font-serif text-sm text-green-dark font-medium">Lectura de Una Runa (Consejo Rápido)</h4>
                      <p className="text-xs text-charcoal/70 mt-1">Brinda una respuesta global del presente. SÍ (si emerge derecha) o NO (si emerge invertida).</p>
                    </div>
                    <div className="border-b border-border-warm/60 pb-3">
                      <h4 className="font-serif text-sm text-green-dark font-medium">Lectura de Tres Runas (Línea de Tiempo)</h4>
                      <p className="text-xs text-charcoal/70 mt-1">Se extraen 3 runas de derecha a izquierda: Runa 1 (Pasado), Runa 2 (Presente) y Runa 3 (Futuro o sendero recomendado).</p>
                    </div>
                    <div>
                      <h4 className="font-serif text-sm text-green-dark font-medium">Cruz Rúnica (Base y Cabeza)</h4>
                      <p className="text-xs text-charcoal/70 mt-1">Suma dos runas adicionales a la lectura de tres: una Runa de Dirección Superior (para la cabeza) y una Runa de Base (raíces y cimientos profundos).</p>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <button
                    onClick={() => setActiveTab('reading')}
                    className="inline-flex items-center gap-2 bg-green-dark text-cream hover:bg-green-dark/95 active:scale-95 transition-all text-sm font-serif tracking-widest uppercase px-6 py-3 rounded shadow-sm cursor-pointer"
                    id="btn-return-reading"
                  >
                    Volver al Oráculo
                  </button>
                </div>
              </motion.div>
            ) : (
              /* SCREEN CONTROLLER FOR READING FLOW */
              <div id="oracle-flow-container">
                {state.screen === 'home' && (
                  <motion.div
                    key="home-screen"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="max-w-xl mx-auto text-center py-10 px-4 space-y-8"
                  >
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-full border border-gold/40 flex items-center justify-center bg-cream shadow-sm">
                        <span className="font-serif text-3xl text-gold font-normal">ᛉ</span>
                      </div>
                      <h2 className="font-serif text-4xl md:text-5xl text-green-dark font-medium tracking-wide">
                        Oráculo de las Runas
                      </h2>
                      <p className="text-xs tracking-widest text-gold uppercase font-medium">
                        Consultas Cósmicas & Diálogo Interior
                      </p>
                    </div>

                    <div className="border-t border-b border-border-warm/80 py-6 text-sm text-charcoal/80 italic font-serif leading-relaxed px-4">
                      "El Oráculo Nórdico funciona en sincronía con nuestras preguntas revelando el sentimiento esencial que tanto necesitamos encontrar, disolviendo temores y fortaleciendo nuestras más profundas aspiraciones."
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={() => setState(prev => ({ ...prev, screen: 'intention' }))}
                        className="w-full bg-green-dark text-cream hover:bg-green-dark/95 active:scale-98 transition-all font-serif text-sm tracking-wider uppercase py-4 rounded shadow-sm font-medium cursor-pointer"
                        id="btn-start-consultation"
                      >
                        Iniciar Consulta
                      </button>
                      <button
                        onClick={() => {
                          setState(prev => ({ ...prev, screen: 'search' }));
                        }}
                        className="w-full border border-green-dark text-green-dark hover:bg-green-dark/5 active:scale-98 transition-all font-serif text-sm tracking-wider uppercase py-4 rounded font-medium cursor-pointer"
                        id="btn-search-directly"
                      >
                        Buscar Runa Directamente
                      </button>
                    </div>

                    <p className="text-xs text-charcoal/40">
                      Oráculo sagrado tradicional de 15 arquetipos rúnicos.
                    </p>
                  </motion.div>
                )}

                {state.screen === 'intention' && (
                  <motion.div
                    key="intention-screen"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="max-w-2xl mx-auto space-y-8 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setState(prev => ({ ...prev, screen: 'home' }))}
                        className="p-2 hover:bg-border-warm/45 rounded-full transition-all text-charcoal/60 hover:text-charcoal"
                        title="Volver"
                        id="btn-back-to-home"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <div>
                        <span className="text-[10px] tracking-widest uppercase text-gold block">Paso 1 de 2</span>
                        <h2 className="font-serif text-2xl text-green-dark font-medium">Establece tu Pregunta o Intención</h2>
                      </div>
                    </div>

                    {/* Guidelines Card wrapper */}
                    <div className="p-5 border border-border-warm rounded bg-[#fdfcfa]/70 space-y-3">
                      <span className="font-serif text-xs text-gold uppercase tracking-wider block font-semibold">Sintonía Sagrada</span>
                      <h4 className="font-serif text-sm text-green-dark font-semibold">¿Cómo elegir y canalizar las runas?</h4>
                      <p className="text-xs text-charcoal/80 leading-relaxed">
                        Serénese, respire profundamente dos o más veces, concéntrese y dirija su atención hacia su ser interior. Haga una pregunta clara y concreta, no aspire a dos preguntas a la vez, sólo concéntrese y repítala en su corazón.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <label htmlFor="intention-input" className="block font-serif text-sm text-green-dark font-medium">
                        Escribe aquí la consulta del consultante:
                      </label>
                      <textarea
                        id="intention-input"
                        value={state.intention}
                        onChange={(e) => setState(prev => ({ ...prev, intention: e.target.value }))}
                        placeholder="Ej. Busco claridad sobre mi situación laboral actual, o ¿Hacia dónde debo dirigir mi energía amorosa?..."
                        className="w-full min-h-[120px] p-4 border border-border-warm rounded bg-[#fdfcfa] focus:ring-1 focus:ring-gold focus:border-gold outline-none text-sm leading-relaxed transition-all font-sans"
                      />
                    </div>

                    {/* Clickable quick presets */}
                    <div className="space-y-2">
                      <span className="text-xs text-charcoal/50 font-medium block">Sugerencias o Ejemplos rápidos:</span>
                      <div className="flex flex-wrap gap-2">
                        {intentionPresets.map((preset, idx) => (
                          <button
                            key={idx}
                            onClick={() => setState(prev => ({ ...prev, intention: preset }))}
                            className={`text-xs px-3 py-2 border rounded-full text-left transition-all cursor-pointer ${
                              state.intention === preset
                                ? 'bg-gold/10 border-gold text-gold font-medium'
                                : 'bg-[#fdfcfa]/40 border-border-warm hover:border-gold/50 text-charcoal/80'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="md:flex gap-4 pt-4 space-y-3 md:space-y-0">
                      <button
                        onClick={() => setState(prev => ({ ...prev, screen: 'search' }))}
                        className="flex-1 bg-green-dark text-cream hover:bg-green-dark/95 active:scale-98 transition-all font-serif text-sm tracking-widest uppercase py-4 rounded font-medium cursor-pointer text-center"
                        id="btn-goto-draw"
                      >
                        Siguiente: Buscar Runa
                      </button>
                      <button
                        onClick={handleRandomDraw}
                        className="w-full md:w-auto px-6 border border-gold text-gold hover:bg-gold/5 active:scale-98 transition-all font-serif text-sm tracking-widest uppercase py-4 rounded font-medium cursor-pointer text-center flex items-center justify-center gap-2"
                        id="btn-instant-draw"
                      >
                        <Sparkles className="w-4 h-4" />
                        Tirada Aleatoria
                      </button>
                    </div>
                  </motion.div>
                )}

                {state.screen === 'search' && (
                  <motion.div
                    key="search-screen"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6 py-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      {/* Left header */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            // If they set intention first, go back to intention. Otherwise back to home.
                            setState(prev => ({ 
                              ...prev, 
                              screen: prev.intention ? 'intention' : 'home' 
                            }));
                          }}
                          className="p-2 hover:bg-border-warm/45 rounded-full transition-all text-charcoal/60 hover:text-charcoal"
                          title="Volver"
                          id="btn-back-search"
                        >
                          <ArrowLeft className="w-5 h-5" />
                        </button>
                        <div>
                          <span className="text-[10px] tracking-widest uppercase text-gold block">Paso 2 de 2</span>
                          <h2 className="font-serif text-2xl text-green-dark font-medium">Buscador de Runas Nórdicas</h2>
                        </div>
                      </div>

                      {/* Randomizer option */}
                      <button
                        onClick={handleRandomDraw}
                        className="self-start md:self-auto px-4 py-2 text-xs border border-gold text-gold hover:bg-gold/5 rounded flex items-center gap-1.5 font-serif uppercase tracking-widest transition-all cursor-pointer"
                        id="btn-random-secondary"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Tirar al Azar
                      </button>
                    </div>

                    {/* Brief hint */}
                    <p className="text-xs text-charcoal/70 leading-relaxed max-w-xl">
                      {state.intention ? (
                        <span>
                          Para la consulta sobre: <span className="font-serif italic text-green-dark">"{state.intention}"</span>. Tira la runa presencialmente, búscala a continuación y selecciónala para conocer la revelación cósmica.
                        </span>
                      ) : (
                        "Para una lectura directa, elige la runa extraída de tu bolsa de runas física o del mazo."
                      )}
                    </p>

                    {/* Search Field */}
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal/40" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre de runa (ej. Ansuz, Dagaz, Isa) o significado..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#fdfcfa] py-3.5 pl-11 pr-10 border border-border-warm rounded text-sm focus:ring-1 focus:ring-gold focus:border-gold outline-none transition-all placeholder:text-charcoal/30"
                        id="rune-search-bar"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-border-warm/30 rounded-full text-charcoal/50"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Runes interactive Grid */}
                    {filteredRunes.length === 0 ? (
                      <div className="py-12 text-center border border-dashed border-border-warm rounded bg-white/40 space-y-2">
                        <HelpCircle className="w-8 h-8 text-gold/60 mx-auto" />
                        <h4 className="font-serif text-sm text-green-dark font-medium">No se encontraron runas</h4>
                        <p className="text-xs text-charcoal/50">Prueba con otra palabra o borra el término de búsqueda.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                        {filteredRunes.map((rune) => (
                          <div
                            key={rune.id}
                            className="group border border-border-warm bg-[#fdfcfa] rounded p-4 flex flex-col items-center justify-center text-center hover:border-gold hover:shadow-sm transition-all"
                          >
                            {/* Norse visual glyph */}
                            <span className="font-serif text-4xl text-green-dark/90 group-hover:text-gold transition-colors block mb-2 font-normal h-12 flex items-center justify-center">
                              {rune.simbolo}
                            </span>
                            <span className="font-serif text-sm font-semibold tracking-wide text-green-dark block">
                              {rune.nombre}
                            </span>
                            {rune.nota && (
                              <span className="text-[9px] text-charcoal/55 line-clamp-1 mt-1 block px-1">
                                {rune.nota}
                              </span>
                            )}
                            
                            {/* Orientation options */}
                            <div className="mt-4 w-full border-t border-border-warm/50 pt-3 space-y-1.5">
                              <button
                                onClick={() => handleConfirmRune(rune, false)}
                                className="w-full text-[10px] font-serif uppercase tracking-wider py-1.5 rounded bg-green-dark text-cream hover:bg-green-dark/90 transition-all font-semibold block cursor-pointer"
                              >
                                Derecha 🟢
                              </button>
                              
                              {rune.invertida ? (
                                <button
                                  onClick={() => handleConfirmRune(rune, true)}
                                  className="w-full text-[10px] font-serif uppercase tracking-wider py-1.5 rounded border border-gold text-gold hover:bg-gold/5 transition-all block cursor-pointer"
                                >
                                  Invertida 🟠
                                </button>
                              ) : (
                                <span className="w-full text-[9px] text-charcoal/40 font-mono tracking-tighter block py-1.5 bg-border-warm/25 rounded select-none">
                                  No Invertible
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {state.screen === 'result' && state.selectedRune && (
                  <motion.div
                    key="result-screen"
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    className="space-y-8 py-4 max-w-2xl mx-auto"
                  >
                    {/* Header back & navigation */}
                    <div className="flex items-center justify-between border-b border-border-warm/60 pb-4">
                      <button
                        onClick={() => setState(prev => ({ ...prev, screen: 'search' }))}
                        className="flex items-center gap-1 text-xs font-serif uppercase tracking-widest text-charcoal/60 hover:text-charcoal"
                        id="btn-back-to-runes"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Buscador
                      </button>
                      <div className="text-right">
                        <span className="text-[10px] tracking-widest uppercase text-gold block">Consulta Activa</span>
                        <span className="font-serif text-xs text-charcoal">Flori Le Mat</span>
                      </div>
                    </div>

                    {/* Intention Summary (If filled) */}
                    {state.intention.trim() && (
                      <div className="p-4 border-l-2 border-gold bg-[#fefdfb] text-sm italic py-3 text-charcoal/90 rounded-r font-serif">
                        <span className="text-[10px] font-sans tracking-widest uppercase text-gold/80 block not-italic font-semibold mb-1">
                          Pregunta o Intencionalidad establecida:
                        </span>
                        "{state.intention.trim()}"
                      </div>
                    )}

                    {/* Center rune display */}
                    <div className="text-center py-6 border border-border-warm rounded bg-[#fdfcfa]/75 space-y-4">
                      {/* Big animating glyph representing upright or inverted */}
                      <div className="relative inline-block">
                        <motion.div
                          animate={{ rotate: state.isReversed ? 180 : 0 }}
                          transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                          className="w-24 h-24 mx-auto border border-gold/40 rounded-full flex items-center justify-center bg-cream shadow-sm"
                        >
                          <span className="font-serif text-5xl text-gold select-none leading-none">
                            {state.selectedRune.simbolo}
                          </span>
                        </motion.div>
                        
                        {/* Orientation Badge floating */}
                        <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-serif uppercase tracking-widest font-semibold px-2.5 py-1 rounded bg-cream border shadow-sm ${
                          state.isReversed ? 'border-gold text-gold' : 'border-green-dark text-green-dark'
                        }`}>
                          {state.isReversed ? 'Invertida' : 'Derecha'}
                        </div>
                      </div>

                      {/* Name of Rune & Details */}
                      <div className="space-y-1.5 pt-2">
                        <h3 className="font-serif text-3xl text-green-dark tracking-wide uppercase font-medium">
                          {state.selectedRune.nombre}
                        </h3>
                        {state.selectedRune.nota && (
                          <p className="text-xs text-charcoal/60 leading-relaxed italic max-w-md mx-auto px-4">
                            "{state.selectedRune.nota}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Deep details mapping */}
                    <div className="space-y-6">
                      {/* 1. Significado */}
                      <div className="space-y-2 border-b border-border-warm/60 pb-4">
                        <div className="flex items-center gap-2 text-green-dark">
                          <span className="text-xs font-serif tracking-widest uppercase text-gold">I. Significado Esencial</span>
                        </div>
                        <p className="text-sm text-charcoal leading-relaxed font-serif font-medium">
                          {state.isReversed 
                            ? state.selectedRune.invertida?.significado 
                            : state.selectedRune.derecha.significado}
                        </p>
                      </div>

                      {/* 2. Guía Interna */}
                      <div className="space-y-2 border-b border-border-warm/60 pb-4">
                        <div className="flex items-center gap-2 text-green-dark">
                          <span className="text-xs font-serif tracking-widest uppercase text-gold">II. Guía Interna</span>
                        </div>
                        <p className="text-sm text-charcoal/90 leading-relaxed font-sans text-justify">
                          {state.isReversed 
                            ? state.selectedRune.invertida?.guiaInterna 
                            : state.selectedRune.derecha.guiaInterna}
                        </p>
                      </div>

                      {/* 3. Situación Externa */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-green-dark">
                          <span className="text-xs font-serif tracking-widest uppercase text-gold">III. Situación Externa</span>
                        </div>
                        <p className="text-sm text-charcoal/90 leading-relaxed font-sans text-justify">
                          {state.isReversed 
                            ? state.selectedRune.invertida?.situacionExterna 
                            : state.selectedRune.derecha.situacionExterna}
                        </p>
                      </div>
                    </div>

                    {/* WhatsApp Action and reset layout */}
                    <div className="border-t border-border-warm pt-6 space-y-4">
                      {/* WHATSAPP CONTAINER ELEMENT CARD */}
                      <div className="p-5 border border-border-warm rounded bg-[#fdfcfa]/70 space-y-3">
                        <h4 className="font-serif text-sm text-green-dark font-semibold">
                          Enviar resultado de la Runa al consultante
                        </h4>
                        <p className="text-xs text-charcoal/70">
                          Introduce el número de WhatsApp del cliente (opcional para abrir chat directo) o déjalo vacío para abrir la agenda de WhatsApp general. El informe contendrá el significado, la guía interna y la situación externa de la runa revelada.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="relative flex-1">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-charcoal/40 font-mono">
                              +
                            </span>
                            <input
                              type="tel"
                              placeholder="5491122334455 (Sufijo de país sin símbolos)"
                              value={clientPhone}
                              onChange={(e) => setClientPhone(e.target.value)}
                              className="w-full bg-cream py-2.5 pl-7 pr-3 border border-border-warm rounded text-xs focus:ring-1 focus:ring-gold focus:border-gold outline-none transition-all placeholder:text-charcoal/40 font-mono"
                            />
                          </div>
                          
                          <button
                            onClick={handleShareWhatsApp}
                            className="w-full sm:w-auto bg-green-dark text-cream hover:bg-green-dark/95 active:scale-95 transition-all text-xs font-serif tracking-widest uppercase px-5 py-3 rounded font-semibold flex items-center justify-center gap-2 cursor-pointer"
                            id="btn-send-whatsapp"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Compartir por WhatsApp
                          </button>
                        </div>
                      </div>

                      {/* New query reset */}
                      <div className="text-center pt-2">
                        <button
                          onClick={handleReset}
                          className="inline-flex items-center gap-2 border border-green-dark text-green-dark hover:bg-green-dark/5 active:scale-95 transition-all text-xs font-serif tracking-widest uppercase px-6 py-3.5 rounded font-medium cursor-pointer"
                          id="btn-new-query"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Nueva Consulta del Oráculo
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* FOOTER AREA */}
      <footer className="border-t border-border-warm bg-cream py-6 px-4 text-center text-xs text-charcoal/50 max-w-4xl mx-auto w-full space-y-1.5">
        <p className="font-serif tracking-wider">
          Oráculo de Runas Nórdicas • Diseñado para la introspección y el desarrollo
        </p>
        <p className="font-sans text-[10px]">
          © {new Date().getFullYear()} Flori Le Mat — Terapeuta Holística. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}
