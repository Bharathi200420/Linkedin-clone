// Mock feed data so the Home screen renders even before the backend is running.
// Once /api/posts is live, HomeScreen.js can swap this for a real fetch.

export default [
  {
    id: 1,
    user: {
      name: "Anitha S",
      headline: "Started a new position as Student Intern at Francis Xavier Engineering College",
      image: null
    },
    content: "Excited to start this new chapter! Grateful for the opportunity and looking forward to learning a lot. #NewBeginnings #Internship",
    image: null,
    time: "1d",
    likeCount: 24,
    commentCount: 5,
    repostCount: 2
  },
  {
    id: 2,
    user: {
      name: "ExamAdda",
      headline: "1K followers",
      image: null
    },
    content: "40 Java Interview Questions You Can't Afford to Miss. Preparing for your next Java interview? Save this post for later.",
    image: null,
    time: "1w",
    likeCount: 87,
    commentCount: 12,
    repostCount: 8
  },
  {
    id: 3,
    user: {
      name: "Anshena Judith N",
      headline: "Celebrate Anshena's work anniversary",
      image: null
    },
    content: "3 years at my current role today! Thankful for the journey, the people, and everything I've learned along the way.",
    image: null,
    time: "2d",
    likeCount: 45,
    commentCount: 9,
    repostCount: 1
  }
];

