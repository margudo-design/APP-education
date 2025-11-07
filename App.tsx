import React, { useState, useCallback } from 'react';
import { getBookRecommendation } from './services/geminiService';
import type { BookRecommendation, BookLength } from './types';

const genres = ['Fantasía', 'Ciencia Ficción', 'Misterio', 'Romance', 'Terror', 'Aventura', 'Histórica', 'Distópica', 'Contemporánea', 'Clásica'];

const BookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mr-3 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
);

const Spinner = () => (
  <div className="flex justify-center items-center my-8">
    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
  </div>
);

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6">
    <label className="block text-orange-600 text-sm font-bold mb-2">{title}</label>
    {children}
  </div>
);

const App: React.FC = () => {
  const [formState, setFormState] = useState({
    novelType: '',
    mood: '',
    length: '' as BookLength,
    genre: '',
    nationalityMatters: false,
    nationality: '',
  });

  const [recommendation, setRecommendation] = useState<BookRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState(prevState => ({ ...prevState, [name]: value }));
  }, []);

  const handleRadioChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'length') {
      setFormState(prevState => ({ ...prevState, length: value as BookLength }));
    }
    if (name === 'nationalityMatters') {
        const matters = value === 'yes';
        setFormState(prevState => ({
            ...prevState,
            nationalityMatters: matters,
            nationality: matters ? prevState.nationality : '',
        }));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setRecommendation(null);

    try {
      const result = await getBookRecommendation(
        formState.novelType,
        formState.mood,
        formState.length,
        formState.genre,
        formState.nationalityMatters ? formState.nationality : ''
      );
      setRecommendation(result);
    } catch (err: any) {
      setError(err.message || 'Ha ocurrido un error inesperado.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const amazonLink = recommendation ? `https://www.amazon.es/s?k=${encodeURIComponent(`${recommendation.title} ${recommendation.author}`)}` : '#';

  return (
    <div className="min-h-screen text-[#4F4A45] p-4 sm:p-6 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center mb-4">
            <BookIcon />
            <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-pink-500">
              Recomendador de Libros AI
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Dime que te apetece leer y encontraré el libro perfecto para ti.
          </p>
        </header>

        <main className="bg-white/70 rounded-2xl shadow-lg p-6 sm:p-8 backdrop-blur-md border border-yellow-400/50">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormSection title="Tipo de novela">
                <input type="text" name="novelType" value={formState.novelType} onChange={handleInputChange} placeholder="Ej: Contemporánea, Clásica..." className="w-full bg-yellow-50/50 text-gray-800 rounded-lg p-2 border border-yellow-400 focus:ring-2 focus:ring-orange-400 focus:outline-none transition-all" />
              </FormSection>

              <FormSection title="¿Cómo te sientes?">
                <input type="text" name="mood" value={formState.mood} onChange={handleInputChange} placeholder="Ej: Aventurero, melancólico..." className="w-full bg-yellow-50/50 text-gray-800 rounded-lg p-2 border border-yellow-400 focus:ring-2 focus:ring-orange-400 focus:outline-none transition-all" required />
              </FormSection>
            </div>

            <FormSection title="Género preferido">
              <select name="genre" value={formState.genre} onChange={handleInputChange} className="w-full bg-yellow-50/50 text-gray-800 rounded-lg p-2 border border-yellow-400 focus:ring-2 focus:ring-orange-400 focus:outline-none transition-all" required>
                <option value="">Selecciona un género</option>
                {genres.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </FormSection>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormSection title="Longitud del libro">
                    <div className="flex gap-4">
                        <label className="flex items-center space-x-2 bg-yellow-100/60 px-3 py-2 rounded-lg cursor-pointer hover:bg-yellow-200/80 transition-colors border border-yellow-200">
                            <input type="radio" name="length" value="corta" checked={formState.length === 'corta'} onChange={handleRadioChange} className="form-radio text-orange-500 bg-yellow-50 focus:ring-orange-500" required />
                            <span>Corta</span>
                        </label>
                        <label className="flex items-center space-x-2 bg-yellow-100/60 px-3 py-2 rounded-lg cursor-pointer hover:bg-yellow-200/80 transition-colors border border-yellow-200">
                            <input type="radio" name="length" value="larga" checked={formState.length === 'larga'} onChange={handleRadioChange} className="form-radio text-orange-500 bg-yellow-50 focus:ring-orange-500" />
                            <span>Larga</span>
                        </label>
                    </div>
                </FormSection>
                <FormSection title="¿Importa la nacionalidad del autor?">
                    <div className="flex gap-4">
                         <label className="flex items-center space-x-2 bg-yellow-100/60 px-3 py-2 rounded-lg cursor-pointer hover:bg-yellow-200/80 transition-colors border border-yellow-200">
                            <input type="radio" name="nationalityMatters" value="yes" checked={formState.nationalityMatters === true} onChange={handleRadioChange} className="form-radio text-orange-500 bg-yellow-50 focus:ring-orange-500"/>
                            <span>Sí</span>
                        </label>
                         <label className="flex items-center space-x-2 bg-yellow-100/60 px-3 py-2 rounded-lg cursor-pointer hover:bg-yellow-200/80 transition-colors border border-yellow-200">
                            <input type="radio" name="nationalityMatters" value="no" checked={formState.nationalityMatters === false} onChange={handleRadioChange} className="form-radio text-orange-500 bg-yellow-50 focus:ring-orange-500"/>
                            <span>No</span>
                        </label>
                    </div>
                </FormSection>
            </div>
            
            {formState.nationalityMatters && (
              <div className="transition-all duration-500">
                <FormSection title="Elige la nacionalidad">
                  <input type="text" name="nationality" value={formState.nationality} onChange={handleInputChange} placeholder="Ej: Japonesa, Estadounidense..." className="w-full bg-yellow-50/50 text-gray-800 rounded-lg p-2 border border-yellow-400 focus:ring-2 focus:ring-orange-400 focus:outline-none transition-all" required />
                </FormSection>
              </div>
            )}

            <button type="submit" disabled={isLoading} className="w-full mt-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-gray-800 font-bold py-3 px-4 rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-md">
              {isLoading ? 'Buscando...' : 'Encontrar mi libro'}
            </button>
          </form>
        </main>
        
        {isLoading && <Spinner />}

        {error && (
            <div className="mt-8 bg-red-100 bg-opacity-80 text-red-800 p-4 rounded-lg border border-red-300 text-center">
                <p className="font-bold">¡Oh no!</p>
                <p>{error}</p>
            </div>
        )}

        {recommendation && !isLoading && (
          <section className="mt-8 animate-fade-in-up">
            <div className="bg-white/70 rounded-2xl shadow-lg overflow-hidden border border-yellow-400/50 backdrop-blur-md">
                <div className="p-6 sm:p-8">
                    <h2 className="text-2xl font-bold text-orange-500 mb-2">Tu recomendación personal</h2>
                    <h3 className="text-3xl font-extrabold text-gray-800">{recommendation.title}</h3>
                    <p className="text-lg text-gray-600 mb-4">por {recommendation.author}</p>
                    <p className="text-gray-700 leading-relaxed">{recommendation.justification}</p>
                    <a href={amazonLink} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block w-full text-center bg-amber-400 text-gray-900 font-bold py-3 px-6 rounded-lg hover:bg-amber-500 transition-all duration-300 transform hover:scale-105 shadow-md">
                        Comprar en Amazon.es
                    </a>
                </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default App;
