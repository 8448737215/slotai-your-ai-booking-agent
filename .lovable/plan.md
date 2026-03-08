## Plan: Fix Build Error + Enhance Scrape-Train Pipeline

### Part 1: Fix Build Error (LiveDemo.tsx)

**Problem**: Line 174 references `typing` which is not a declared variable. The component uses `streaming` as the state variable instead.

**Fix**: Replace `typing` with `streaming` on line 174 of `src/components/landing/LiveDemo.tsx`.

---

### Part 2: Enhanced Scrape-Train Pipeline

The current `scrape-train` edge function already crawls the website, extracts text, generates embeddings, and creates a system prompt + quick prompts. The user wants it to extract richer details like:

- Keywords and suggested keywords
- Features/services mentioned on the site
- Business metadata (social links, email, phone from website)
- FAQs found on the site
- Testimonials/reviews
- Pricing info

**Approach**: Add a new `analyzeWebsiteContent()` function in the `scrape-train` edge function that uses OpenRouter (Trinity Large) to extract structured business intelligence from the scraped content. This extracted data will:

1. Be stored as a JSON column on the `chatbots` table (`website_analysis JSONB`)
2. Be fed into the system prompt generator for a much richer, more accurate prompt
3. Be displayed on the AI Agent dashboard page so the owner can see what was extracted

#### Database Change

Add a new column to `chatbots`:

```sql
ALTER TABLE chatbots ADD COLUMN website_analysis JSONB DEFAULT '{}';
```

#### Edge Function Changes (`scrape-train/index.ts`)

Add a new function `analyzeWebsiteContent()` that calls OpenRouter to extract structured data:

```
Input: all scraped page content
Output JSON: {
  business_name, tagline, description,
  keywords: [...],
  features: [...],
  services_detected: [{name, price?, duration?}],
  faqs: [{question, answer}],
  contact: {phone, email, address, social_links},
  testimonials: [{quote, author}],
  pricing_info: string,
  tone: string,
  target_audience: string,
  unique_selling_points: [...]
}
```

The analysis result feeds into `generateSystemPrompt()` so the prompt includes:

- Detected FAQs as inline knowledge
- Exact pricing and service details
- Business tone/voice matching
- USPs and features for the AI to highlight

#### Enhanced System Prompt Generation

Update `generateSystemPrompt()` to accept the analysis JSON and produce a much richer prompt that includes:

- All detected FAQs with answers
- Exact service names, prices, durations
- Contact details found on website
- Business personality/tone guidance
- Keywords the AI should naturally use

#### AI Agent Dashboard Enhancement

Update `AIAgent.tsx` to display the extracted website analysis:

- Show detected keywords as tags
- Show extracted FAQs in a list
- Show detected services vs. manually entered services
- Show suggested improvements ("We found these FAQs on your site - verify they're correct")

#### Retrain Flow

When "Retrain" is clicked from the AI Agent page, the same enhanced pipeline runs again, re-extracting all structured data and regenerating the system prompt with the latest content.

### Files to Change


| File                                       | Change                                                                                   |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `src/components/landing/LiveDemo.tsx`      | Fix `typing` → `streaming` (line 174)                                                    |
| `supabase/functions/scrape-train/index.ts` | Add `analyzeWebsiteContent()`, enhance `generateSystemPrompt()`, save `website_analysis` |
| `src/pages/dashboard/AIAgent.tsx`          | Display extracted website analysis (keywords, FAQs, detected services)                   |
| Database migration                         | Add `website_analysis JSONB` column to `chatbots`                                        |


### Technical Details

- The analysis call uses OpenRouter Trinity Large (free tier) with a structured JSON extraction prompt
- JSON parsing is wrapped in try/catch with an empty `{}` fallback
- The analysis runs after scraping but before system prompt generation, so the prompt can use the structured data
- Max content sent to analysis: 10,000 chars (prioritizing service/pricing pages)
- The `website_analysis` column stores the raw JSON for display in the dashboard  
  
make dashbord with real data and and create user profile and make sure i can text my agent on dashborad agent demo section and there i should able to see my sytemt prompt and there i can add more context or edit system prompt and all required things like phone voice call configaration and all of things 
- &nbsp;