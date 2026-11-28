import axios from "axios";
import { useState, useEffect, useRef } from "react";
const API = import.meta.env.VITE_SERVER_API || "http://localhost:3000";

function TestInterface() {
  const [conversations, setConversations] = useState([]);
  const [query, setQuery] = useState("");

  async function getRespose() {
    const response = await fetch(`${API}/test`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    // console.log("Status:", response);
  }

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [conversations]);

  return (
    <div className="bg-[#333] text-[#eee] p-3">
      <div className="">
        <div>
          <textarea
            className="border w-100 p-2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button className="border p-2" onClick={getRespose}>
          Click to get response
        </button>
      </div>

      <div className="flex gap-3 flex-col">
        {conversations?.map((item, idx) => {
          if (item.type == "code") {
            return (
              <div key={idx + "ks"} className="border p-2">
                {item.code.code}
              </div>
            );
          } else if (item.type == "card") {
            return (
              <JobCard
                key={idx + "ms"}
                title={item.card.title}
                imglink={item.card?.imglink}
              />
            );
          }
          return <div key={item.text + idx}>{item.text}</div>;
        })}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

export default TestInterface;

export const JobCard = ({
  title,
  company = "ABC Company",
  imglink = "nunuu",
  skills = ["AI/ML", "SDE", "DSA"],
}) => {
  const [liked, setLiked] = useState(false);
  return (
    <div className="max-w-sm rounded-xl overflow-hidden shadow-lg bg-white border border-gray-200 p-5 flex flex-col justify-between">
      {" "}
      <div>
        {" "}
        <div className="flex items-center space-x-4 mb-4">
          {" "}
          <img
            className="w-12 h-12 rounded-full object-cover"
            src={imglink}
            alt={company}
          />{" "}
          <div>
            {" "}
            <h3 className="font-bold text-lg text-gray-800">{title}</h3>{" "}
            <p className="text-gray-500 text-sm">{company}</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-2 mb-6">
          {" "}
          {skills.map((skill, index) => (
            <span
              key={index}
              className="bg-blue-50 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-md">
              {" "}
              {skill}{" "}
            </span>
          ))}{" "}
        </div>{" "}
      </div>{" "}
      <div className="flex items-center justify-between mt-auto">
        {" "}
        <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors">
          {" "}
          Apply Now{" "}
        </button>{" "}
        <button
          onClick={() => setLiked(!liked)}
          className={`p-2 rounded-full border ${liked ? "border-red-500 text-red-500 bg-red-50" : "border-gray-300 text-gray-500 bg-white"} transition-colors`}>
          {" "}
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            {" "}
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />{" "}
          </svg>{" "}
        </button>{" "}
      </div>{" "}
    </div>
  );
};
