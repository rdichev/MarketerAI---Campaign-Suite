import React, { useState } from 'react';
import { Loader2, Sparkles, Image as ImageIcon, Copy, Check, RefreshCw, Send, MonitorPlay, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { CampaignRequest, GeneratedCampaign, ImageSize } from '../types';
import { generateCampaignText, generateCampaignImage } from '../services/geminiService';

const CampaignGenerator: React.FC = () => {
  const [loadingText, setLoadingText] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [campaign, setCampaign] = useState<GeneratedCampaign | null>(null);
  const [formData, setFormData] = useState<CampaignRequest>({
    productName: '',
    objective: '',
    targetAudience: '',
    tone: 'Professional & Persuasive',
    imageSize: '1K',
  });
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingText(true);
    setCampaign(null);
    try {
      const textResult = await generateCampaignText(formData);
      setCampaign(textResult);
      
      // Auto-trigger image generation
      setLoadingImage(true);
      try {
        const imageBase64 = await generateCampaignImage(textResult.visualDescription, formData.imageSize);
        setCampaign(prev => prev ? { ...prev, imageUrl: imageBase64 } : null);
      } catch (imgErr) {
        console.error("Image gen failed but text succeeded", imgErr);
        // We keep the text result even if image fails
      } finally {
        setLoadingImage(false);
      }

    } catch (error) {
      alert("Failed to generate campaign. Please try again.");
    } finally {
      setLoadingText(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6">
      {/* Left Panel: Input */}
      <div className="w-full lg:w-1/3 bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit sticky top-6">
        <div className="flex items-center gap-2 mb-6 text-indigo-600">
          <Zap className="w-6 h-6" />
          <h2 className="text-xl font-bold text-slate-900">New Campaign</h2>
        </div>
        
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Product / Service</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleInputChange}
              required
              placeholder="e.g. Eco-friendly Water Bottle"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Campaign Objective</label>
            <input
              type="text"
              name="objective"
              value={formData.objective}
              onChange={handleInputChange}
              required
              placeholder="e.g. Drive 20% more sales for summer"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Target Audience</label>
            <textarea
              name="targetAudience"
              value={formData.targetAudience}
              onChange={handleInputChange}
              required
              rows={2}
              placeholder="e.g. environmentally conscious millennials"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white outline-none transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tone</label>
              <select
                name="tone"
                value={formData.tone}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white outline-none"
              >
                <option>Professional & Persuasive</option>
                <option>Friendly & Casual</option>
                <option>Urgent & Exciting</option>
                <option>Luxury & Exclusive</option>
                <option>Witty & Humorous</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Image Size</label>
              <select
                name="imageSize"
                value={formData.imageSize}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white outline-none"
              >
                <option value="1K">1K (Standard)</option>
                <option value="2K">2K (High Res)</option>
                <option value="4K">4K (Ultra HD)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingText || loadingImage}
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {loadingText ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="w-5 h-5" /> Generate Campaign</>
            )}
          </button>
        </form>
      </div>

      {/* Right Panel: Output */}
      <div className="w-full lg:w-2/3 space-y-6">
        {!campaign && !loadingText && (
          <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50">
            <MonitorPlay className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">Ready to create? Fill out the details to generate your campaign.</p>
          </div>
        )}

        {loadingText && !campaign && (
           <div className="h-full min-h-[400px] flex flex-col items-center justify-center space-y-4">
             <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
             <p className="text-slate-600 font-medium">Drafting subject lines...</p>
           </div>
        )}

        {campaign && (
          <>
            {/* Subject Lines */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-indigo-500" /> Subject Line Options
              </h3>
              <div className="space-y-3">
                {campaign.subjectLines.map((subject, idx) => (
                  <div key={idx} className="group flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-indigo-100 transition-all">
                    <span className="text-slate-700 font-medium">{subject}</span>
                    <button
                      onClick={() => copyToClipboard(subject, idx)}
                      className="p-2 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-indigo-50 transition-colors"
                      title="Copy to clipboard"
                    >
                      {copiedIndex === idx ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Visuals */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
               <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-pink-500" /> Campaign Visual
              </h3>
              <div className="bg-slate-900 rounded-lg overflow-hidden min-h-[300px] flex items-center justify-center relative group">
                {loadingImage ? (
                  <div className="text-center text-white/80">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3" />
                    <p className="text-sm">Rendering {formData.imageSize} image...</p>
                  </div>
                ) : campaign.imageUrl ? (
                  <>
                    <img 
                      src={campaign.imageUrl} 
                      alt="Campaign Visual" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <a href={campaign.imageUrl} download={`campaign-visual-${formData.imageSize}.png`} className="bg-white text-slate-900 px-4 py-2 rounded-full font-medium hover:bg-slate-100 transition-colors">
                         Download {formData.imageSize}
                       </a>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-white/50 p-6">
                    <p>Image generation failed.</p>
                    <button 
                        onClick={() => {
                            setLoadingImage(true);
                            generateCampaignImage(campaign.visualDescription, formData.imageSize)
                                .then(url => setCampaign(prev => prev ? {...prev, imageUrl: url} : null))
                                .finally(() => setLoadingImage(false));
                        }}
                        className="mt-2 text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mx-auto"
                    >
                        <RefreshCw className="w-4 h-4" /> Retry
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-4 p-3 bg-slate-50 rounded-lg text-sm text-slate-600 border border-slate-100">
                <span className="font-semibold text-slate-800">Prompt Used:</span> {campaign.visualDescription}
              </div>
            </div>

            {/* Email Body */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide">Preview</span>
                Email Copy
              </h3>
              <div className="prose prose-slate max-w-none prose-headings:text-slate-800 prose-p:text-slate-600 prose-a:text-indigo-600">
                <ReactMarkdown>{campaign.emailBody}</ReactMarkdown>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CampaignGenerator;