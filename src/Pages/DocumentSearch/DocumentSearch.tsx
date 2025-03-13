import { useEffect, useState } from "react";
import { pushAlertMessage } from "../../slices/alerts";
import { useAppDispatch } from "../../hooks";

const DocumentSearch = () => {

  const [question, setQuestion] = useState('');
  const [buttonSearchClick, setButtonSearchClick] = useState<boolean>(false);
  const [searchResult, setSearchResult] = useState<string>("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");

  const dispatch = useAppDispatch();
  // useEffect(() => {
  //   if (buttonSearchClick) {
  //     HandleSearchApi(question)
  //   }
  // }, [buttonSearchClick])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuestion(e.target.value);
  };
  const handleSearchButton = () => {
    if (question.trim().length <= 0) {
      dispatch(pushAlertMessage({
        type: 'error',
        message: 'Please enter a search query',
      }));
    } else {
      setButtonSearchClick(true);
      HandleSearchApi(question)
    }
    
  }

  const HandleSearchApi = async (question: string) => {
    fetch("http://127.0.0.1:8000/query_pdfs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question: question.trim()
      })
    })
      .then(response => response.json())
      .then(data => {
        console.log(data)
        setSearchResult(data)
      })
      .catch(error => console.error("Error:", error));
  };


  return (
    <>
      <div className="search-bar position-relative">
        <input type="text" placeholder="Search" onChange={handleSearch} value={question} />
        <button onClick={handleSearchButton} className="btn btn-primary large-btn btn-outline">Search</button>
      </div> 
      <div className={`position-absolute top-10 start-0 w-100  bg-dark   search-forms ${buttonSearchClick ? ' show' : 'hide'}`}>
        <div className="search-form-inner">
          <div className="search-result-inner">
            {
              JSON.stringify(searchResult)
            }
          </div>
          <div className="close-search-result" onClick={() => setButtonSearchClick(false)}>
            close
          </div>
        </div>
      </div>
    </>
  )
}

export default DocumentSearch;