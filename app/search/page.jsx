"use client";
import { useEffect, useState } from "react";
import MenuBar from "../components/MenuBar";
import SearchBar from "../components/SearchBar";
import List from "../components/List";
import Result from "../components/Result";

function SearchPage() {
  const [result, setResult] = useState(true);

  let text = "Search for people";
  let detail =
    "Explore and connect with new individuals by using the search box above.";
  if (!result) {
    text = "No results found";
    detail = `It looks like there are no results to show right now. Try adjusting your search terms or check back later for updates!`;
  }
  const [searchValue, setSearchValue] = useState();
  const handleSearch = (e) => {
    setSearchValue(e.target.value);
    if (e.target.value == "") {
      setResult(true);
    }
    else {
      setResult(false)
    }
  };
  const [searchResult, setsearchResult] = useState();
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/search?name=${searchValue}`, {
          method: "GET",
          headers: {
            'Content-Type': "application/json",
          }
        });
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        setsearchResult(await response.json());
        console.log(response)

      } catch (error) {
        console.error('Error fetching interests:', error); // Handle errors
      }
    }
    fetchData();
  }, [searchValue])

  useEffect(() => {
    console.log("search result: ", searchResult)
  }, [searchResult])

  return (
    <div className="flex flex-col h-full ">
      {/* SearchBar Section */}
      <div className="flex-shrink-0 flex flex-col px-6 pt-10 pb-4 w-full text-base tracking-normal whitespace-nowrap bg-white border-b border-zinc-200 text-zinc-400">
        <SearchBar className="w-full" onChange={(e) => handleSearch(e)} />
      </div>
      <div className="flex-grow flex items-center mx-auto w-full max-w-lg">
        {searchValue && searchResult ? (
          searchResult.length > 0 ? (
            <div className="flex flex-col flex-grow overflow-hidden">
              <div className="flex flex-shrink-0 flex-col gap-3 text-center p-3 font-semibold text-xl text-black">
                {searchResult.length} Accounts found
              </div>
              <div className="flex-grow overflow-y-auto">
                <List detail={searchResult} />
              </div>
            </div>
          ) : (
            <div className="flex flex-grow overflow-y-auto">
              <Result text={text} detail={detail} />
            </div>
          )) : (
          <div className="flex flex-grow overflow-y-auto">
            <Result text={text} detail={detail} />
          </div>
        )}
      </div>


      {/* MenuBar Section */}
      <div className="flex-shrink-0">
        <MenuBar />
      </div>
    </div >
  );
}

export default SearchPage;
