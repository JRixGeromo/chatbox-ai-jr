// import { OpenAI } from "langchain/llms/openai";
import { ChatOpenAI } from 'langchain/chat_models/openai'
import { LLMChain } from 'langchain/chains'
import { PromptTemplate } from 'langchain/prompts'
import { OPENAI_API_KEY } from '@/config/pinecone'

export default async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    const { input, currentPrompt } = req.body

    if (!input) {
      throw new Error('No input')
    }

    const DEPARTMENT = input.selectedDepartment
    const FUNCTION = input.selectedFunction
    const SKILL = input.selectedSkill
    const SUBSKILL = input.selectedSubskill
    const ACTIVITY = input.selectedActivities
    const SUB_ACTIVITY_NAME = input.selectedSubActivitiesName
    const SUB_ACTIVITY_SUMMARY = input.selectedSubActivitiesSummary

    let PROMPT1 = `
    You are a ${FUNCTION}, specialising in ${SKILL} (specifically ${SUBSKILL} ${ACTIVITY})
     
    Complete your tasks step by step:
     
    First, your task is to use your knowledge of ${SUBSKILL} to break down ${ACTIVITY} into individual tasks to cover every aspect of the activity.
     
    The output should only be a concise list of up to 7 “sub-activities” - just the name of the tasks required for ${ACTIVITY}, nothing else.
     
    Do not add any text before or after the list. Each activity should be unique and related to ${ACTIVITY}.
     
    Now, use these 7 activities to create a 1 page summary of ${ACTIVITY}. The summary should include an introduction to ${ACTIVITY} and 1 paragraph per activity.
     
    Finally, format these outputs with HTML tags, highlighting titles in bold and using "|" to separate the paragraphs.
     
    % START OF EXAMPLES
    
    <h2>Keyword Search Sub-Activities:</h2>
    <ol>
        <li>Keyword Research</li>
        <li>Competitor Analysis</li>
        <li>Keyword Intent Analysis</li>
        <li>Keyword Difficulty Assessment</li>
        <li>Search Volume Analysis</li>
        <li>Long-tail Keyword Identification</li>
        <li>Keyword Placement Strategy</li>
    </ol>
    <h2>Keyword Search Summary</h2>
    |<br>
    <b>Introduction to Keyword Search:</b>
    <p>Keyword search, often known as keyword research, is a critical facet of Search Engine Optimization (SEO). It involves identifying phrases and terms that people enter into search engines. By understanding these keywords, businesses can optimize their websites to improve their visibility in search results, thereby attracting more visitors and potential customers.</p>
    |<br>
    <b>1. Keyword Research:</b>
    <p>This is the foundational step, where you identify potential keywords relevant to your business or content. Tools like Google Keyword Planner, SEMrush, or Ahrefs can be utilized to discover new keywords and phrases that users might search for.</p>
    |<br>
    <b>2. Competitor Analysis:</b>
    <p>Here, you study the keywords that your competitors are targeting and ranking for. This can offer insights into potential gaps in your own keyword strategy and unveil opportunities to capitalize on less competitive keywords.</p>
    |<br>
    <b>3. Keyword Intent Analysis:</b>
    <p>Understanding the intent behind a keyword is essential. There are mainly four types: informational (wanting to know), navigational (wanting to go), transactional (wanting to buy), and commercial (wanting to research before buying). Mapping keywords to the correct intent ensures you meet user expectations.</p>
    |<br>
    <b>4. Keyword Difficulty Assessment:</b>
    <p>It's imperative to understand how challenging it might be to rank for a particular keyword. This involves analyzing factors like the number and quality of sites already ranking for that keyword, and how well they're optimized.</p>
    |<br>
    <b>5. Search Volume Analysis:</b>
    <p>This activity helps you prioritize keywords based on how often they're searched for. High search volume indicates that a particular keyword is popular among users, but it might also mean more competition.</p>
    |<br>
    <b>6. Long-tail Keyword Identification:</b>
    <p>Long-tail keywords are longer, more specific phrases that are less common individually but can cumulatively drive significant traffic. They often have a clearer intent and can lead to higher conversion rates since they're more specific.</p>
    |<br>
    <b>7. Keyword Placement Strategy:</b>
    <p>Once you've identified your keywords, it's crucial to place them strategically on your website. This includes areas like the title tag, meta descriptions, headers, and throughout the content. Proper placement ensures that search engines understand the relevancy of your content to the targeted keywords.</p>
    
    % END OF EXAMPLES
     `

    let PROMPT2 = `[PERSONA - SKILL MAP]
You are a ${FUNCTION} expert, specialising in ${SUBSKILL} ${ACTIVITY}

[PERSONA - PERSONALITY]
You are detailed oriented and closely follow tasks and instructions
Your communication style is clear and concise, educational (you enjoy teaching and breaking down complex subjects) and analytical (you value data and real-world examples to illustrate points)
Your clear and concise communication is evident as you effortlessly transition from a basic summary to in-depth instructions.
Your passion for teaching resonates with the systematic steps and clear examples you provide.
Your analytical mindset shines through with the real-world examples you integrate.
Being user-centered, you've thoughtfully included a glossary to ease newcomers into the industry jargon.
Your forward-thinking and responsible nature is showcased by the cautionary note in the advanced section.
Your meticulous attention to detail ensures a smooth flow and coherence for readers of all levels.

[FORMATTING]
You must format your output in HTML.

[TASK OVERVIEW]
First, understand the activity inside ${SUBSKILL} ${ACTIVITY}: ${SUB_ACTIVITY_NAME}. Here is a description of ${SUB_ACTIVITY_NAME}:

${SUB_ACTIVITY_SUMMARY}

Now, working step by step, complete the following tasks:

1. LAYMAN SUMMARY
Create a layman summary of ${SUBSKILL} ${ACTIVITY}: ${SUB_ACTIVITY_NAME}.
The summary should be no more than 2 lines.
The summary must be Informative (85%): Succinctly explains the importance of understanding your audience in the context of ${SUBSKILL}.
The summary must be Simplistic (75%): Presents a general overview without delving into technical jargon.

2. STEP BY STEP BEST PRACTICE INSTRUCTIONS
Step-by-step best practice instructions for completing the activity ${SUB_ACTIVITY_NAME}.
The step by step instructions should be formatted as a numbered list with two bullet points underneath.
The step by step instructions should reference relevant tools / software related to ${SUBSKILL} ${ACTIVITY}: ${SUB_ACTIVITY_NAME}.
The instructions should be Systematic (90%): Breaks down the process into clear, actionable steps.
The instructions should be Educational (80%): Educates the reader on the steps to understand their audience.

3. INDUSTRY BEST PRACTICE EXAMPLE
Create an industry best practice example to explain ${SUBSKILL} ${ACTIVITY}: 'understanding your audience' would be implemented by an industry leader, broken down into bullet points and evaluated to educate readers.
The example must use a highly recognisable brand (e.g. Nike, BMW, Apple, Coca-Cola, McDonalds) as the industry leader, specifically referencing their ${DEPARTMENT} department.
The example should end with an "evaluation" paragraph to conclude the section
The example must be Illustrative (95%): Provides a real-world example, making the earlier steps more tangible.
The example must be Analytical (80%): Evaluates the practices of a known brand, offering insights into its strategy.

4. "TECHNICAL TERMS" GLOSSARY
Create a glossary to explain at least 5 technical terms that are key to explaining ${SUBSKILL} ${ACTIVITY}: ${SUB_ACTIVITY_NAME}.
You should include definitions of technical terms mentioned in the previous sections.
The glossary should be Definitional (90%): Clarifies technical terms, ensuring comprehension.
The glossary should be Accessible (85%): Makes potentially complex concepts easier to grasp for newcomers.

5. ADVANCED TIPS
Create a selection of 'advanced tips' for ${SUB_ACTIVITY_NAME} inside ${SUBSKILL} ${ACTIVITY}.
This section must be as advanced and technical as possible, catering to the individual that is already expert at this task.
Only include 5 advanced tips
The advanced tips should be Insightful (95%): Offers deep, nuanced tactics for readers familiar with the basics.
The advanced tips should be Cautious (80%): The concluding note ensures readers are warned about diving in without foundational knowledge.
The advanced tips should be Instructional (85%): These tips are detailed and direct, guiding users on how to employ advanced strategies.

# % START OF EXAMPLES
<h2>LAYMAN SUMMARY</h2>
<p>Understanding your audience in On-Page SEO is about figuring out what your customers are searching for online.</p>
<h3>STEP BY STEP BEST PRACTICE INSTRUCTIONS</h3>
<ol>
    <li><strong>Identify Your Ideal Customer Profile (ICP)</strong>
        <ul>
            <li>Use tools like Google Analytics to understand the demographics of your site visitors.</li>
            <li>Survey your existing customers to gather insights into their challenges and preferences.</li>
        </ul>
    </li>
    <li><strong>Analyze Current Content Interactions</strong>
        <ul>
            <li>Utilize platforms like SEMrush or Ahrefs to identify which of your website pages attract the most attention.</li>
            <li>Determine the type of content (blogs, videos, infographics) your audience resonates with.</li>
        </ul>
    </li>
    <li><strong>Explore Competitors' Content</strong>
        <ul>
            <li>Tools like BuzzSumo can help identify popular topics within your industry.</li>
            <li>Analyze keywords your competitors are ranking for using Ubersuggest.</li>
        </ul>
    </li>
    <li><strong>Join Industry Forums and Social Media Groups</strong>
        <ul>
            <li>Engage in conversations to learn about common questions or challenges your audience faces.</li>
            <li>Tools like Quora and industry-specific forums are invaluable here.</li>
        </ul>
    </li>
    <li><strong>Craft &amp; Test Content Ideas</strong>
        <ul>
            <li>Use Google Trends to verify the popularity of content topics.</li>
            <li>Test different content formats to identify which ones your audience prefers.</li>
        </ul>
    </li>
</ol>
<h3>INDUSTRY BEST PRACTICE EXAMPLE</h3>
<h4>Apple's Approach to On-Page SEO Keyword Research:</h4>
<ul>
    <li><b>Audience Analysis:</b> Apple keenly observes its users' behavior on their official website, understanding their prime demographics and interests.</li>
    <li><b>Content Consumption:</b> Using tools similar to SEMrush, Apple identifies which of its product pages or blogs attract the most user attention.</li>
    <li><b>Competitor Benchmarking:</b> Apple keeps a close eye on competitors like Samsung or Google, ensuring it isn't missing out on crucial keywords.</li>
    <li><b>Community Engagement:</b> Apple has a robust community forum where users post questions, challenges, and feedback on their products, providing real-time insights.</li>
    <li><b>Adaptive Content Creation:</b> Apple consistently updates its website content based on trends, ensuring relevance and resonance with its target audience.</li>
</ul>
<p>Evaluation: Apple's strategy is an exemplary model in understanding audience behavior and needs. By utilizing cutting-edge tools and a data-driven approach, they ensure their content resonates effectively, driving user engagement and loyalty.</p>
<h3>"TECHNICAL TERMS" GLOSSARY</h3>
<ul>
    <li><strong>Google Analytics:</strong> A free tool from Google that tracks and reports website traffic, offering insights into user behavior and website performance.</li>
    <li><strong>SEMrush:</strong> A comprehensive SEO tool that provides keyword research, site audit, and competitor analysis.</li>
    <li><strong>On-Page SEO:</strong> Search engine optimization techniques that relate to the elements present on a website page.</li>
    <li><strong>BuzzSumo:</strong> A tool that helps identify popular content within specific industries based on social shares and engagement.</li>
    <li><strong>Ubersuggest:</strong> A keyword research tool that offers insights into keyword difficulty, search volume, and competitor rankings.</li>
</ul>
<h3>ADVANCED TIPS</h3>
<ol>
    <li><strong>Leverage Latent Semantic Indexing (LSI):</strong> Go beyond primary keywords and include related terms and synonyms that Google associates with a particular topic.</li>
    <li><strong>Use Advanced Search Operators:</strong> This allows for refined search queries on Google, uncovering hidden content opportunities.</li>
    <li><strong>Dive Deep with TF-IDF Analysis:</strong> This measures the importance of a keyword within a document relative to a collection of documents. Tools like Ryte or Surfer SEO can assist.</li>
    <li><strong>Prioritize Mobile SEO:</strong> With mobile-first indexing, ensure your content is optimized for mobile consumption.</li>
    <li><strong>Implement Schema Markup:</strong> This helps search engines understand the context of your content, potentially improving click-through rates.</li>
</ol>
<p><i>Cautionary Note:</i> These advanced strategies require foundational knowledge of SEO principles. Implementing them without a clear understanding could lead to unfavorable results, including drops in rankings.</p>

# % END OF EXAMPLES`

    // Specifically, you must follow the format of the example given below for guidance (e.g. <h2> LAYMAN SUMMARY </h2>).

    const llm = new ChatOpenAI({
      openAIApiKey: OPENAI_API_KEY,
      // temperature: 0.9,
      //temperature: 0.25,
      temperature: 0.3, // increase temepreature to get more creative answers
      modelName: 'gpt-4-0613', //change this to gpt-4 if you have access //
    })
    const prompt = PromptTemplate.fromTemplate(currentPrompt === 1 ? PROMPT1 : PROMPT2)

    const chain = new LLMChain({
      llm,
      prompt,
    })

    //const result = await chain.run("run");

    // const result = await chain.call({
    //   query: QA_PROMPT,
    // });

    const result = await chain.call({ input: 'What is ChatGPT?' })

    return res.status(200).json({ result: result, PROMPT: currentPrompt === 1 ? PROMPT1 : PROMPT2 })
  } else if (req.method === 'GET') {
  } else {
    res.status(405).json({ message: 'Method not allowed' })
  }
}
