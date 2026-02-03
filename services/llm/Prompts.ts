const Prompts = [
  {
    PROMPT1: [
      `You are a FUNCTION, specialising in SKILL and SUBSKILL ACTIVITY
      Complete your tasks step by step
      First, your task is to use your knowledge of SUBSKILL to break down ACTIVITY into individual tasks to cover every aspect of the activity.
      The output should only be a concise list of up to 7 “sub-activities” - just the name of the tasks required for ACTIVITY, nothing else.
      Do not add any text before or after the list. Each activity should be unique and related to ACTIVITY.
      Now, use these 7 activities to create a 1 page summary of ACTIVITY. The summary should include an introduction to ACTIVITY and 1 paragraph per activity.`,
    ],
  },
  {
    PROMPT2: [''],
  },
]

export default Prompts
