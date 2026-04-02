import { useState } from 'react'
import './App.css'

function App() {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [imageUrl, setImageUrl] = useState(null)
  const [error, setError] = useState(null)

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setIsGenerating(true)
    setImageUrl(null)
    setError(null)

    try {
      const response = await fetch(
        "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ inputs: prompt }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to generate image. Please try again.')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      setImageUrl(url)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Something went wrong')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="app-container">
      <main className="generator-card">
        <header className="card-header">
          <h1 className="title">AI Image Studio</h1>
          <p className="subtitle">Bring your imagination to life.</p>
        </header>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <div className="bento-grid">
          <section className="input-section bento-item">
            <textarea
              className="prompt-input"
              placeholder="Describe what you want to see (e.g., A cyberpunk city at night with neon lights...)"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
              rows={4}
              spellCheck={false}
            />
            <button
              className={`generate-button ${isGenerating ? 'is-generating' : ''}`}
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
            >
              {isGenerating ? (
                <>
                  <span className="spinner spinner-small"></span>
                  Generating...
                </>
              ) : (
                'Generate Image'
              )}
            </button>
          </section>

          <section className="display-section bento-item display-item">
            {isGenerating && (
              <div className="status-overlay pulse">
                <span className="spinner spinner-large"></span>
                <p>Dreaming up your image...</p>
              </div>
            )}

            {!isGenerating && !imageUrl && (
              <div className="status-overlay blank-slate">
                <div className="placeholder-icon">🎨</div>
                <p>Your brilliant creation will appear here</p>
              </div>
            )}

            {!isGenerating && imageUrl && (
              <div className="image-result">
                <img src={imageUrl} alt={prompt} />
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
