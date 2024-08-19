import React, { useState } from "react";
import OpenAI from "openai";
import { BeatLoader } from "react-spinners";
import axios from "axios";
import "./App.css";

const App = () => {
  const [formData, setFormData] = useState({ language: "english", article: "" });
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recentSummaries, setRecentSummaries] = useState([]);

  const openai = new OpenAI({
    apiKey: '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',
    dangerouslyAllowBrowser: true
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const translateAndSummarize = async () => {
    const { language, article } = formData;

    try {
      setIsLoading(true);
      
  
      const translationPrompt = language === "english" ? article : `Translate this into English: ${article}`;
      const translationResponse = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "user", content: translationPrompt }
        ],
        temperature: 0.3,
        max_tokens: 100,
      });

      const translatedArticle = translationResponse.choices[0].message.content.trim();

      const summaryResponse = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "user", content: `Summarize this article: ${translatedArticle}` }
        ],
        temperature: 0.3,
        max_tokens: 150,
      });

      const summaryText = summaryResponse.choices[0].message.content.trim();
      setSummary(summaryText);
      addToRecentSummaries(summaryText);

    } catch (error) {
      console.error("Error processing article:", error);
      setSummary("Failed to process the article. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const addToRecentSummaries = (summaryText) => {
    setRecentSummaries([summaryText, ...recentSummaries.slice(0, 4)]);
  };

  const handleOnSubmit = async (e) => {
    e.preventDefault();
    if (!formData.article.trim()) {
      setSummary("Please enter an article to summarize.");
      return;
    }
    await translateAndSummarize();
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Translate and Summarize</h1>
        <form onSubmit={handleOnSubmit}>
          <div className="choices">
            <input
              type="radio"
              id="english"
              name="language"
              value="english"
              defaultChecked={formData.language === "english"}
              onChange={handleInputChange}
            />
            <label htmlFor="english">English</label>

            <input
              type="radio"
              id="french"
              name="language"
              value="french"
              onChange={handleInputChange}
            />
            <label htmlFor="french">French</label>

            <input
              type="radio"
              id="spanish"
              name="language"
              value="spanish"
              onChange={handleInputChange}
            />
            <label htmlFor="spanish">Spanish</label>

            <input
              type="radio"
              id="japanese"
              name="language"
              value="japanese"
              onChange={handleInputChange}
            />
            <label htmlFor="japanese">Japanese</label>
          </div>

          <textarea
            name="article"
            placeholder="Paste your article here..."
            onChange={handleInputChange}
          ></textarea>

          <button type="submit" disabled={isLoading}>
            {isLoading ? <BeatLoader size={12} color={"red"} /> : "Translate & Summarize"}
          </button>
        </form>

        <div className="summary">
          <h2>Summary</h2>
          <div>{summary}</div>
        </div>

        <div className="recent-summaries">
          <h2>Recently Summarized:</h2>
          <ul>
            {recentSummaries.map((item, index) => (
              <li key={index}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default App;
