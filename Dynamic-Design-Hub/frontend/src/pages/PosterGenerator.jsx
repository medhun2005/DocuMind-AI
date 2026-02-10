import { useState } from 'react';
import { generatePoster } from '../api/client';
import { Loader2, Download, Wand2, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

const PosterGenerator = () => {
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('Modern Minimalist');
  const [imageUrl, setImageUrl] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const styles = [
    "Modern Minimalist",
    "Cyberpunk / Neon",
    "Corporate Professional",
    "Abstract Geometric",
    "Vintage / Retro",
    "3D Render"
  ];

  const handleGenerate = async () => {
    if (!topic) return;

    setIsGenerating(true);
    setImageUrl(null);

    try {
      const res = await generatePoster(topic, style);

      // safe extraction
      const url = res?.imageUrl || res?.data?.imageUrl || null;

      setImageUrl(url);
    } catch (error) {
      console.error("Failed to generate", error);
      alert("Failed to generate poster");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold">AI Poster Studio</h1>
        <p className="text-gray-400">Generate professional marketing assets in seconds.</p>
      </header>

      <div className="flex-1 flex gap-8">
        {/* Controls */}
        <div className="w-1/3 glass-panel p-6 h-fit">
          <div className="space-y-6">

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Topic / Prompt</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. A poster for a tech conference in Tokyo about AI..."
                className="w-full h-32 bg-black/20 border border-glassBorder rounded-lg p-4 focus:outline-none focus:border-cyan-500/50 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Art Style</label>
              <div className="grid grid-cols-2 gap-2">
                {styles.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStyle(s)}
                    className={`p-3 rounded-lg text-sm text-left transition-all ${
                      style === s
                        ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-400'
                        : 'bg-white/5 border border-transparent hover:bg-white/10 text-gray-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!topic || isGenerating}
              className="w-full py-4 rounded-xl btn-gradient font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Wand2 size={20} /> Generate Poster
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 glass-panel p-6 flex items-center justify-center bg-black/20 relative overflow-hidden">

          {imageUrl ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group"
            >
              <img
                src={imageUrl}
                alt="Generated Poster"
                className="max-h-[600px] rounded-lg shadow-2xl"
              />

              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                <a
                  href={imageUrl}
                  target="_blank"
                  rel="noreferrer"
                  download="poster.png"
                  className="px-6 py-3 bg-white text-black rounded-full font-bold flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform"
                >
                  <Download size={20} /> Download HD
                </a>
              </div>
            </motion.div>
          ) : (
            <div className="text-center text-gray-500">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
                  <p className="animate-pulse">Dreaming up your design...</p>
                </div>
              ) : (
                <>
                  <ImageIcon size={64} className="mx-auto mb-4 opacity-20" />
                  <p>Enter a topic and generate to see results</p>
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default PosterGenerator;
