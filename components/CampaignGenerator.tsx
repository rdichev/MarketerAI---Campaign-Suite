import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, Image as ImageIcon, Copy, Check, RefreshCw, Send, MonitorPlay, Zap, Save, History, Trash2, ChevronRight, Calendar } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { CampaignRequest, GeneratedCampaign, ImageSize, SavedCampaign } from '../types';
import { generateCampaignText, generateCampaignImage } from '../services/geminiService';

const CampaignGenerator: React.FC = () => {
  const [loadingText, setLoadingText] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [campaign, setCampaign] = useState<GeneratedCampaign | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  
  // View state: 'create' or 'history'
  const [view, setView] = useState<'create' | 'history'>('create');
  
  // Saved campaigns state
  const [savedCampaigns, setSavedCampaigns] = useState<SavedCampaign[]>([]);

  const [formData, setFormData] = useState<CampaignRequest>({
    productName: '',
    objective: '',
    targetAudience: '',
    tone: 'Professional & Persuasive',
    imageSize: '1K',
  });
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('marketerAI_campaigns');
      if (saved) {
        setSavedCampaigns(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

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

  const handleSaveCampaign = () => {
    if (!campaign) return;

    try {
      const newSavedCampaign: SavedCampaign = {
        ...campaign,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        originalRequest: formData,
      };

      const updated = [newSavedCampaign, ...savedCampaigns];
      setSavedCampaigns(updated);
      localStorage.setItem('marketerAI_campaigns', JSON.stringify(updated));
      
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } catch (e) {
      console.error("Save failed", e);
      alert("Failed to save. Storage might be full.");
    }
  };

  const handleDeleteCampaign = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = savedCampaigns.filter(c => c.id !== id);
    setSavedCampaigns(updated);
    localStorage.setItem('marketerAI_campaigns', JSON.stringify(updated));
  };

  const handleLoadCampaign = (saved: SavedCampaign) => {
    setCampaign(saved);
    setFormData(saved.originalRequest);
    setView('create'); // Switch back to create view to see details
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6">
      {/* Left Panel: Input / History */}
      <div className="w-full lg:w-1/3 bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-fit sticky top-6 max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
        
        {/* Toggle Header */}
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-indigo-600">
                {view === 'create' ? <Zap className="w-6 h-6" /> : <History className="w-6 h-6" />}
                <h2 className="text-xl font-bold text-slate-900">
                    {view === 'create' ? "New Campaign" : "Saved History"}
                </h2>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => setView('create')}
                    className={`p-2 rounded-md transition-all ${view === 'create' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                    title="Create New"
                >
                    <Zap className="w-4 h-4" />
                </button>
                <button 
                    onClick={() => setView('history')}
                    className={`p-2 rounded-md transition-all ${view === 'history' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                    title="View History"
                >
                    <History className="w-4 h-4" />
                </button>
            </div>
        </div>
        
        {view === 'create' ? (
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
        ) : (
            <div className="space-y-3">
                {savedCampaigns.length === 0 ? (
                    <div className="text-center text-slate-500 py-10">
                        <History className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p>No saved campaigns yet.</p>
                    </div>
                ) : (
                    savedCampaigns.map(saved => (
                        <div 
                            key={saved.id}
                            onClick={() => handleLoadCampaign(saved)}
                            className="group p-4 bg-slate-50 border border-slate-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer relative"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-slate-800 line-clamp-1">{saved.originalRequest.productName}</h3>
                                <button
                                    onClick={(e) => handleDeleteCampaign(e, saved.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-xs text-slate-500 mb-2 line-clamp-2">{saved.subjectLines[0]}</p>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                <Calendar className="w-3 h-3" />
                                <span>{formatDate(saved.createdAt)}</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        )}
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
            {/* Toolbar */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800">Campaign Results</h3>
                <div className="flex items-center gap-3">
                    {showSaveSuccess && (
                        <div className="flex items-center gap-1 text-green-600 bg-green-50 px-3 py-1.5 rounded-lg text-sm font-medium transition-all">
                            <Check className="w-4 h-4" /> Saved Successfully
                        </div>
                    )}
                    <button
                        onClick={handleSaveCampaign}
                        disabled={showSaveSuccess}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:text-indigo-600 font-medium transition-colors shadow-sm disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        Save Campaign
                    </button>
                </div>
            </div>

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