/**
 * Renders the `blocks` array of a case-study section (see src/content/caseStudies.js).
 * Add a new block type by adding a component to BLOCKS.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { itemVariants } from './animations';
import Card from './Card';
import { BLOCK_BG } from '@/lib/theme';

const hover = { scale: 1.005, y: -2 };
const body = 'text-sm md:text-base font-medium leading-relaxed';

const Bullet = ({ n }) => (
  <div className="w-7 h-7 bg-ink text-white rounded-full flex items-center justify-center text-xs font-black flex-shrink-0">{n}</div>
);

const TextBlock = ({ text }) => (
  <Card>
    <p className={`${body} text-ink/80`}>{text}</p>
  </Card>
);

const CalloutBlock = ({ tone = 'coral', text }) => {
  const dark = tone === 'ink';
  return (
    <motion.div variants={itemVariants} whileHover={hover} className={`${BLOCK_BG[tone] || BLOCK_BG.coral} border-2 border-black rounded-xl p-5`}>
      <p className={`${body} ${dark ? 'text-white' : 'text-ink/80'}`}>{text}</p>
    </motion.div>
  );
};

const StepsBlock = ({ title, items = [] }) => (
  <motion.div variants={itemVariants} whileHover={hover} className="bg-blush border-2 border-black rounded-2xl p-6 md:p-8">
    {title && <p className="text-lg font-display font-black text-ink mb-6">{title}</p>}
    {items.map((step, i) => (
      <div key={i} className="flex gap-3 mb-4 last:mb-0">
        <Bullet n={i + 1} />
        <div className="bg-white border-2 border-black rounded-xl p-4 flex-1">
          <p className={`${body} text-ink/80`}>{step}</p>
        </div>
      </div>
    ))}
  </motion.div>
);

const ListBlock = ({ title, items = [] }) => (
  <Card>
    {title && <p className="text-lg font-display font-black text-ink mb-6">{title}</p>}
    {items.map((item, i) => (
      <div key={i} className="flex items-center gap-3 mb-3 last:mb-0 bg-canvas border-2 border-black rounded-xl p-4">
        <span className="text-xs font-black text-ink/40 w-8">{i + 1}.</span>
        <p className="text-sm text-ink/80 font-medium leading-relaxed">{item}</p>
      </div>
    ))}
  </Card>
);

const Tile = ({ label, value, tone, large }) => (
  <motion.div
    variants={itemVariants}
    whileHover={{ scale: 1.02, y: -2 }}
    className={`${BLOCK_BG[tone] || BLOCK_BG.white} border-2 border-black rounded-2xl ${large ? 'p-6' : 'p-5'} text-center`}
  >
    <p className="text-xs font-black text-ink/40 uppercase">{label}</p>
    <p className={`font-display font-black ${large ? 'text-3xl' : 'text-xl'} text-ink mt-2`}>{value}</p>
  </motion.div>
);

const TilesBlock = ({ items = [] }) => (
  <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {items.map((k, i) => <Tile key={i} {...k} />)}
  </motion.div>
);

const KpisBlock = ({ items = [] }) => (
  <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
    {items.map((k, i) => <Tile key={i} {...k} large />)}
  </motion.div>
);

const HighlightBlock = ({ title, text, kicker }) => (
  <motion.div variants={itemVariants} whileHover={hover} className="bg-ink border-2 border-black rounded-2xl p-6">
    {title && <p className="text-white font-display font-black text-lg">{title}</p>}
    {text && <p className="text-white/70 text-sm mt-2 leading-relaxed">{text}</p>}
    {kicker && <p className="text-coral font-black mt-3">{kicker}</p>}
  </motion.div>
);

const RetroBlock = ({ items = [] }) => (
  <motion.div variants={itemVariants} whileHover={hover} className="bg-blush border-2 border-black rounded-2xl p-7">
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="flex gap-3">
          <Bullet n={i + 1} />
          <p className={`${body} text-ink/80`}>{item}</p>
        </div>
      ))}
    </div>
  </motion.div>
);

export const BLOCKS = {
  text: TextBlock,
  callout: CalloutBlock,
  steps: StepsBlock,
  list: ListBlock,
  tiles: TilesBlock,
  kpis: KpisBlock,
  highlight: HighlightBlock,
  retro: RetroBlock,
};

const Blocks = ({ blocks = [] }) => (
  <div className="space-y-4">
    {blocks.map((block, i) => {
      const Component = BLOCKS[block.type];
      if (!Component) {
        if (import.meta.env.DEV) console.error(`Unknown case-study block type: "${block.type}"`);
        return null;
      }
      return <Component key={i} {...block} />;
    })}
  </div>
);

export default Blocks;
