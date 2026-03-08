import { useEffect, useState } from "react";

const useFetchPage = (fetchFn, dataKey) => {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = (page) => {
    setIsLoading(true);
    fetchFn(page)
      .then(res => {
        setData(res.data[dataKey]);
        setTotalPages(res.data.pagination.pages);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    load(currentPage);
  }, [currentPage]);

  return { data, setData, isLoading, currentPage, setCurrentPage, totalPages, load };
};

export default useFetchPage;
