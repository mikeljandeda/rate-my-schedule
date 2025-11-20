

export default function Post(){
    return(
        <div className="post">
        <h1>Here is another post!</h1>


        <div className="icon-container">
          <button className="icon-button" aria-label="Book">
            <img src="/assets/book.svg" alt="" />
          </button>


          <button className="icon-button" aria-label="Comment">
            <img src="/assets/comment-2-svgrepo-com.svg" alt="" />
          </button>
        </div>
      </div>
    );
}