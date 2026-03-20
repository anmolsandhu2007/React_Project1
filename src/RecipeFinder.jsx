import React, { useState } from 'react';
import './RecipeFinder.css';

function RecipeFinder() {
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [onlyVegetarian, setOnlyVegetarian] = useState(false);
  const [showOnlyFavourites, setShowOnlyFavourites] = useState(false);

  const applyVegFilter = (meals) => {
    if (!onlyVegetarian) return meals;
    return meals.filter((meal) => {
      const cat = (meal.strCategory || '').toLowerCase();
      const tags = (meal.strTags || '').toLowerCase();
      return (
        cat.includes('vegetarian') ||
        tags.includes('vegetarian') ||
        tags.includes('veggie')
      );
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setError('Type an ingredient or dish name to search.');
      return;
    }
    setError('');
    setLoading(true);
    setExpandedId(null);

    try {
      const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(
        query.trim()
      )}`;
      const res = await fetch(url);
      const data = await res.json();

      let meals = data.meals || [];
      meals = applyVegFilter(meals);

      if (!meals.length) {
        setRecipes([]);
        setError('No recipes found. Try another ingredient or turn off filters.');
      } else {
        setRecipes(meals);
      }

      setShowOnlyFavourites(false);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavourite = (meal) => {
    const exists = favourites.some((fav) => fav.idMeal === meal.idMeal);
    if (exists) {
      setFavourites((prev) => prev.filter((fav) => fav.idMeal !== meal.idMeal));
    } else {
      setFavourites((prev) => [...prev, meal]);
    }
  };

  const isFavourite = (id) =>
    favourites.some((fav) => fav.idMeal === id);

  const toggleDetails = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleFavouritesFilterClick = () => {
    setShowOnlyFavourites((prev) => !prev);
    setExpandedId(null);
    setError('');
  };

  const listToRender = showOnlyFavourites
    ? applyVegFilter(favourites)
    : recipes;

  return (
    <div className="rf-page">
      <div className="rf-shell">
        <header className="rf-hero">
          <div>
            <h1 className="rf-hero-title">
              <span className="rf-hero-icon">🍽️</span>
              Smart Recipe Finder
            </h1>
            <p className="rf-hero-sub">
              Find recipes by ingredient, inspect details, and pin your favourites for later.
            </p>
          </div>

          <button
            type="button"
            className={`rf-stat-pill ${showOnlyFavourites ? 'rf-stat-pill-active' : ''}`}
            onClick={handleFavouritesFilterClick}
          >
            <span className="rf-stat-label">
              {showOnlyFavourites ? 'Showing favourites' : 'Favourites'}
            </span>
            <span className="rf-stat-value">{favourites.length}</span>
          </button>
        </header>

        <section className="rf-controls">
          <form className="rf-search" onSubmit={handleSearch}>
            <div className="rf-search-input-wrap">
              <span className="rf-search-icon">🔍</span>
              <input
                type="text"
                className="rf-search-input"
                placeholder="Search by ingredient or meal name (e.g. chicken, paneer, pasta)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="rf-btn rf-btn-primary"
              disabled={loading}
            >
              {loading ? 'Searching…' : 'Search'}
            </button>
          </form>

          <div className="rf-filters-row">
            <label className="rf-toggle">
              <input
                type="checkbox"
                checked={onlyVegetarian}
                onChange={(e) => setOnlyVegetarian(e.target.checked)}
              />
              <span>Vegetarian only</span>
            </label>

            <div className="rf-chip-row">
              <button
                type="button"
                className="rf-chip"
                onClick={() => setQuery('chicken')}
              >
                Chicken
              </button>
              <button
                type="button"
                className="rf-chip"
                onClick={() => setQuery('paneer')}
              >
                Paneer
              </button>
              <button
                type="button"
                className="rf-chip"
                onClick={() => setQuery('pasta')}
              >
                Pasta
              </button>
              <button
                type="button"
                className="rf-chip"
                onClick={() => setQuery('salad')}
              >
                Salad
              </button>
            </div>
          </div>

          {!showOnlyFavourites && error && (
            <div className="rf-banner rf-banner-error">{error}</div>
          )}
          {!showOnlyFavourites && !error && !listToRender.length && !loading && (
            <div className="rf-banner rf-banner-info">
              Start by searching for an ingredient above, or tap a quick chip.
            </div>
          )}
          {showOnlyFavourites && !favourites.length && (
            <div className="rf-banner rf-banner-info">
              You have no favourites yet. Mark recipes with “Favourite ❤️” to see them here.
            </div>
          )}
        </section>

        <section className="rf-results">
          <div className="rf-grid">
            {listToRender.map((meal) => (
              <article key={meal.idMeal} className="rf-card">
                <div className="rf-card-img-wrap">
                  <img
                    className="rf-card-img"
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                  />
                  <div className="rf-card-label">
                    {meal.strCategory} · {meal.strArea}
                  </div>
                  {isFavourite(meal.idMeal) && (
                    <div className="rf-card-fav-indicator">★ Saved</div>
                  )}
                </div>

                <div className="rf-card-body">
                  <h2 className="rf-card-title">{meal.strMeal}</h2>
                  <p className="rf-card-tags">
                    {meal.strTags
                      ? meal.strTags.split(',').slice(0, 3).join(' • ')
                      : 'No tags'}
                  </p>

                  <div className="rf-card-actions">
                    <button
                      type="button"
                      className="rf-btn rf-btn-ghost"
                      onClick={() => toggleDetails(meal.idMeal)}
                    >
                      {expandedId === meal.idMeal ? 'Hide details' : 'Show details'}
                    </button>

                    <button
                      type="button"
                      className={`rf-btn rf-btn-fav ${
                        isFavourite(meal.idMeal) ? 'rf-btn-fav-active' : ''
                      }`}
                      onClick={() => toggleFavourite(meal)}
                    >
                      {isFavourite(meal.idMeal) ? '❤️ Favourited' : 'Favourite ❤️'}
                    </button>
                  </div>

                  {expandedId === meal.idMeal && (
                    <div className="rf-details">
                      <div className="rf-details-section">
                        <h3>Ingredients</h3>
                        <ul className="rf-ingredients">
                          {Array.from({ length: 20 }).map((_, idx) => {
                            const i = idx + 1;
                            const ing = meal[`strIngredient${i}`];
                            const meas = meal[`strMeasure${i}`];
                            if (!ing || ing.trim() === '') return null;
                            return (
                              <li key={i}>
                                <span>{ing}</span>
                                {meas && (
                                  <span className="rf-ingredients-meas">{meas}</span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="rf-details-section">
                        <h3>Instructions</h3>
                        <p className="rf-instructions">
                          {meal.strInstructions}
                        </p>
                      </div>

                      {meal.strSource && (
                        <a
                          href={meal.strSource}
                          target="_blank"
                          rel="noreferrer"
                          className="rf-link"
                        >
                          Open full recipe ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default RecipeFinder;
