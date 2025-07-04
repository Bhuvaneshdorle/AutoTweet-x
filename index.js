require("dotenv").config();
const { TwitterApi } = require("twitter-api-v2");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cron = require("node-cron");

const twitterClient = new TwitterApi({
  appKey: process.env.TWITTER_APP_KEY,
  appSecret: process.env.TWITTER_APP_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET,
});
const rwClient = twitterClient.readWrite;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); 

const prompts = [
  "Act as a smart tech-savvy Twitter creator writing short, viral tweets for Indian students, developers, and Tier 2 founders,Write a fresh, original tweet under 280 characters,Do NOT end with `...` or incomplete sentences,Make it concise, complete, and tweet-ready,Use real examples or trends from the last 2 days,do not use hashtags",
];


async function generateTweet() {
  const prompt = prompts[Math.floor(Math.random() * prompts.length)];

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const text = result.response.text().trim();
    return text.length <= 280 ? text : text.slice(0, 277) + "...";
  } catch (error) {
    console.error("❌ Gemini API error:", error.message);
    return null;
  }
}


async function postTweet() {
  const tweet = await generateTweet();
  if (!tweet) {
    console.log("⚠️ Skipping tweet due to generation error.");
    return;
  }

  try {
    await rwClient.v2.tweet(tweet);
    console.log("✅ Tweet posted:", tweet);
  } catch (err) {
    console.error("❌ Twitter API error:", err.message);
  }
}

//Test function to post a tweet
// async function postTweet() {
//   const tweet = "✅ This is a test tweet from my Gemini-Twitter bot.";

//   try {
//     await rwClient.v2.tweet(tweet);
//     console.log("Tweet posted successfully:", tweet);
//   } catch (err) {
//     console.error("❌ Twitter API error:", err);
//   }
// }



cron.schedule("0 */6 * * *", postTweet);

postTweet();
