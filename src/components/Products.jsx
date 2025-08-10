import React, { useState, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { addCart } from "../redux/action";
import axios from "axios";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { productList } from "../utils/products";

const Products = () => {
  const [data, setData] = useState(productList);
  const [filter, setFilter] = useState(data);
  const [loading, setLoading] = useState(false);
  const [searchProduct, setSearchProduct] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [aiMessage, setAiMessage] = useState("");

  const dispatch = useDispatch();

  const addProduct = (product) => {
    dispatch(addCart(product));
  };

  const Loading = () => {
    return (
      <>
        <div className="col-12 py-5 text-center">
          <Skeleton height={40} width={560} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
        <div className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4">
          <Skeleton height={592} />
        </div>
      </>
    );
  };

  const filterProduct = (cat) => {
    const updatedList = data.filter((item) => item.category === cat);
    setFilter(updatedList);
  };

  const filterByPrice = (min, max) => {
    const updatedList = data.filter(
      (item) =>
        (min === "" || item.price >= Number(min)) &&
        (max === "" || item.price <= Number(max))
    );
    setFilter(updatedList);
  };

  useEffect(() => {
    if (searchProduct.trim() === "") {
      setFilter(data);
    } else {
      const updatedList = data.filter((item) =>
        item.title.toLowerCase().includes(searchProduct.toLowerCase())
      );
      setFilter(updatedList);
    }
  }, [searchProduct, data]);

  const aiSearch = (e) => {
    e.preventDefault();
    if (!aiMessage.trim()) {
      toast.error("Please enter a message");
      return;
    }
    const lowerCaseMessage = aiMessage.toLowerCase();

    const filters = {
      keywords: [],
      maxPrice: Infinity,
      minPrice: 0,
      minRating: 0,
    };

    const clientPrice = lowerCaseMessage.match(/under\s*\$?(\d+)/);
    if (clientPrice) {
      filters.maxPrice = Number(clientPrice[1]);
    }
    if (lowerCaseMessage.includes("cheap")) {
      filters.maxPrice = 20;
    }
    if (lowerCaseMessage.includes("expensive")) {
      filters.minPrice = 40;
    }

    const goodReviewPhrases = [
      "good reviews",
      "high rating",
      "top rated",
      "best seller",
      "excellent",
      "five stars",
      "5 stars",
      "highly rated",
      "recommended",
      "popular",
      "customer favorite",
      "well reviewed",
      "positive feedback",
      "trusted",
      "quality product",
      "great reviews",
      "favorite",
    ];
    if (goodReviewPhrases.some((phrase) => lowerCaseMessage.includes(phrase))) {
      filters.minRating = 4;
    }

    const commonWords = [
      "show",
      "me",
      "with",
      "under",
      "and",
      "the",
      "a",
      "an",
    ];
    const words = lowerCaseMessage
      .split(/\s+/)
      .filter((w) => !commonWords.includes(w));
    filters.keywords = words.filter(
      (w) =>
        !w.match(/\$?\d+/) &&
        w !== "good" &&
        w !== "reviews" &&
        w !== "high" &&
        w !== "rating"
    );

    const updatedList = data.filter((p) => {
      const keywordMatch = filters.keywords.some(
        (kw) =>
          p.title.toLowerCase().includes(kw) ||
          p.category.toLowerCase().includes(kw) ||
          p.description.toLowerCase().includes(kw)
      );

      const priceMatch =
        p.price >= filters.minPrice && p.price <= filters.maxPrice;
      const ratingMatch = (p.rating.rate ?? 0) >= filters.minRating;

      return keywordMatch && priceMatch && ratingMatch;
    });

    setAiMessage("");
    setFilter(updatedList);
  };

  const ShowProducts = () => {
    return (
      <>
        <div className="buttons text-center pt-0 pb-2">
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => setFilter(data)}
          >
            All
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("men's clothing")}
          >
            Men's Clothing
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("women's clothing")}
          >
            Women's Clothing
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("jewelery")}
          >
            Jewelery
          </button>
          <button
            className="btn btn-outline-dark btn-sm m-2"
            onClick={() => filterProduct("electronics")}
          >
            Electronics
          </button>
        </div>

        {filter.map((product) => {
          return (
            <div
              id={product.id}
              key={product.id}
              className="col-md-4 col-sm-6 col-xs-8 col-12 mb-4"
            >
              <div className="card text-center h-100" key={product.id}>
                <img
                  className="card-img-top p-3"
                  src={product.image}
                  alt="Card"
                  height={300}
                />
                <div className="card-body">
                  <h5 className="card-title">
                    {product.title.substring(0, 12)}...
                  </h5>
                  <p className="card-text">
                    {product.description.substring(0, 90)}...
                  </p>
                </div>
                <div className="flex gap-2">
                  <span>⭐{product.rating.rate}</span>
                  <span>({product.rating.count})</span>
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item lead">$ {product.price}</li>
                  {/* <li className="list-group-item">Dapibus ac facilisis in</li>
                    <li className="list-group-item">Vestibulum at eros</li> */}
                </ul>
                <div className="card-body">
                  <Link
                    to={"/product/" + product.id}
                    className="btn btn-dark m-1"
                  >
                    Buy Now
                  </Link>
                  <button
                    className="btn btn-dark m-1"
                    onClick={() => {
                      toast.success("Added to cart");
                      addProduct(product);
                    }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </>
    );
  };
  return (
    <>
      <div className="container my-3 py-3">
        <div className="row">
          <div className="col-12">
            <h2 className="display-5 text-center">Latest Products</h2>
            <hr />
          </div>
        </div>

        <div className="row justify-content-center">
          <div className="text-center pt-5 pb-5">
            <h3>AI search</h3>
            <form onSubmit={(e) => aiSearch(e)}>
              <input
                type="text"
                placeholder="E.g.Show me running shoes under $100 with good reviews"
                className="display-7 py-1 px-2"
                value={aiMessage}
                onChange={(e) => setAiMessage(e.target.value)}
              />
              <button className="btn btn-outline-dark btn-sm m-2" type="submit">
                Submit
              </button>
            </form>
          </div>
          <div className="text-center pt-5 pb-5">
            <h3>Search products</h3>
            <input
              type="text"
              placeholder="Search product"
              value={searchProduct}
              onChange={(e) => setSearchProduct(e.target.value)}
              className="display-7 py-1 px-2"
            />
          </div>

          <div className="text-center  pt-0 pb-5">
            <span>Price: </span>
            <input
              type="number"
              placeholder="Min"
              className="form-control d-inline-block w-auto mx-1"
              value={minPrice}
              onChange={(e) => {
                const val = e.target.value;
                setMinPrice(val);
                filterByPrice(val, maxPrice);
              }}
            />
            <input
              type="number"
              placeholder="Max"
              className="form-control d-inline-block w-auto mx-1"
              value={maxPrice}
              onChange={(e) => {
                const val = e.target.value;
                setMaxPrice(val);
                filterByPrice(minPrice, val);
              }}
            />
          </div>
          {loading ? <Loading /> : <ShowProducts />}
        </div>
      </div>
    </>
  );
};

export default Products;
