function otpTemplate(otp: string) {
  return `
  <html>
    <body style="font-family: Arial, sans-serif; padding: 20px; background: #f9fafb;">
      <div style="max-width: 500px; margin: auto; background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h2 style="color: #111827; text-align: center;">🔐 Your Verification Code</h2>
        <p style="font-size: 16px; color: #374151;">Use the following one-time password (OTP) to verify your account:</p>
        <div style="font-size: 32px; font-weight: bold; text-align: center; margin: 24px 0; color: #2563eb;">
          ${otp}
        </div>
        <p style="font-size: 14px; color: #6b7280;">This code will expire in 10 minutes. If you didn’t request this, you can safely ignore this email.</p>
        <p style="text-align: center; margin-top: 20px; font-size: 12px; color: #9ca3af;">© ${new Date().getFullYear()} DevLadder</p>
      </div>
    </body>
  </html>
  `;
}

export { otpTemplate };

interface featureProps {
  title: string;
  description: string;
  icon: string;
}

export const featureCardsDescription: featureProps[] = [
  {
    title: "Comprehensive Courses",
    description:
      "Access a wide range of carefully curated courses designed by industry experts.",
    icon: "📚",
  },
  {
    title: "Interactive Quizzes",
    description:
      "Engage in engaging quizzes to test your knowledge and improve your understanding.",
    icon: "🧪",
  },
  {
    title: "Progress Tracking",
    description:
      "Monitor your progress and keep track of your learning journey.",
    icon: "📊",
  },
  {
    title: "Community Engagement",
    description:
      "Engage with a vibrant community of learners and share your knowledge.",
    icon: "👥",
  },
];

interface PublicNavigationItemsProps {
  name: string;
  href: string;
}

export const PublicNavigationItems: PublicNavigationItemsProps[] = [
  {
    name: "Home",
    href: "/",
  },
  {
    name: "courses",
    href: "/courses",
  },
];

export const courseCategories = [
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Machine Learning",
  "Artificial Intelligence",
  "Cloud Computing",
  "Cybersecurity",
  "DevOps",
  "Database & SQL",
  "Programming Languages",
  "Game Development",
  "UI/UX Design",
  "Graphic Design",
  "Business & Management",
  "Marketing & SEO",
  "Finance & Accounting",
  "Health & Fitness",
  "Personal Development",
  "Photography & Video",
  "Music & Arts",
] as const;
