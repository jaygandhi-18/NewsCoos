import React, { useState, useEffect } from "react";
import NewsItem from "./Newsitem";
import Spinner from "./Spinner";
import InfiniteScroll from "react-infinite-scroll-component";

function News({
  country = "us",
  pageSize = 9,
  category = "general",
  apiKey,
  setProgress,
}) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  useEffect(() => {
    let ignore = false;

    const updateNews = async () => {
      setProgress(10);
      const url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&apiKey=${apiKey}&page=1&pageSize=${pageSize}`;
      setLoading(true);
      try {
        const data = await fetch(url);
        setProgress(30);
        const parsedData = await data.json();
        setProgress(70);
        if (!ignore) {
          if (data.ok && Array.isArray(parsedData.articles)) {
            setArticles(parsedData.articles);
            setTotalResults(parsedData.totalResults || 0);
          } else {
            setArticles([]);
            setTotalResults(0);
          }
          setPage(1);
          setLoading(false);
        }
      } catch (error) {
        if (!ignore) {
          setArticles([]);
          setTotalResults(0);
          setLoading(false);
        }
      } finally {
        if (!ignore) {
          setProgress(100);
        }
      }
    };

    updateNews();
    return () => {
      ignore = true;
    };
  }, [country, category, apiKey, pageSize, setProgress]);

  const fetchMoreData = async () => {
    const nextPage = page + 1;
    setPage(nextPage);

    const url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&apiKey=${apiKey}&page=${nextPage}&pageSize=${pageSize}`;

    try {
      const data = await fetch(url);
      const parsedData = await data.json();
      if (data.ok && Array.isArray(parsedData.articles)) {
        setArticles((prevArticles) => prevArticles.concat(parsedData.articles));
        setTotalResults(parsedData.totalResults || 0);
      }
    } catch (error) {
      // Keep existing articles if loading the next page fails.
    }
  };

  return (
    <>
      <h1 className="text-center" style={{ margin: "35px 0px" }}>
        NewsCoos - Top {capitalizeFirstLetter(category)} Headlines
      </h1>

      {loading && <Spinner />}

      <InfiniteScroll
        dataLength={articles.length}
        next={fetchMoreData}
        hasMore={articles.length < totalResults}
        loader={<Spinner />}>
        <div className="container">
          <div className="row">
            {articles.map((element) => (
              <div className="col-md-4" key={element.url}>
                <NewsItem
                  title={element.title || ""}
                  description={element.description || ""}
                  imageUrl={element.urlToImage}
                  newsUrl={element.url}
                  author={element.author}
                  date={element.publishedAt}
                  source={element.source.name}
                />
              </div>
            ))}
          </div>
        </div>
      </InfiniteScroll>
    </>
  );
}

export default News;
