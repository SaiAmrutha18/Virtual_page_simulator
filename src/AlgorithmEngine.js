/**
 * Logical engines for Page Replacement Algorithms
 */

export const simulateFIFO = (referenceString, frameCount) => {
  let frames = [];
  let history = [];
  let faults = 0;
  let hits = 0;

  referenceString.forEach((page, index) => {
    let isHit = frames.includes(page);
    let replacedPage = null;
    let type = "fault";

    if (isHit) {
      hits++;
      type = "hit";
    } else {
      faults++;
      if (frames.length < frameCount) {
        frames.push(page);
      } else {
        replacedPage = frames.shift();
        frames.push(page);
      }
    }

    history.push({
      step: index + 1,
      page,
      frames: [...frames],
      isHit,
      replacedPage,
      type,
      explanation: isHit 
        ? `Page ${page} is already in memory (HIT).` 
        : (replacedPage !== null 
            ? `Page ${page} not in memory. Replaced oldest page ${replacedPage} (FIFO).`
            : `Page ${page} not in memory. Occupied empty frame.`)
    });
  });

  return { history, faults, hits, frameCount };
};

export const simulateLRU = (referenceString, frameCount) => {
  let frames = [];
  let usage = []; // Stores indices of pages in frames to track recency
  let history = [];
  let faults = 0;
  let hits = 0;

  referenceString.forEach((page, index) => {
    let frameIdx = frames.indexOf(page);
    let isHit = frameIdx !== -1;
    let replacedPage = null;
    let type = "fault";

    if (isHit) {
      hits++;
      type = "hit";
      // Update usage: move this page to the end (most recently used)
      usage.splice(usage.indexOf(page), 1);
      usage.push(page);
    } else {
      faults++;
      if (frames.length < frameCount) {
        frames.push(page);
        usage.push(page);
      } else {
        // Least recently used is the first one in usage array
        replacedPage = usage.shift();
        let replaceIdx = frames.indexOf(replacedPage);
        frames[replaceIdx] = page;
        usage.push(page);
      }
    }

    history.push({
      step: index + 1,
      page,
      frames: [...frames],
      isHit,
      replacedPage,
      type,
      explanation: isHit 
        ? `Page ${page} accessed recently (HIT). Moved to MRU.` 
        : (replacedPage !== null 
            ? `Page ${page} not in memory. Replaced least recently used page ${replacedPage}.`
            : `Page ${page} not in memory. Occupied empty frame.`)
    });
  });

  return { history, faults, hits, frameCount };
};

export const simulateOptimal = (referenceString, frameCount) => {
  let frames = [];
  let history = [];
  let faults = 0;
  let hits = 0;

  referenceString.forEach((page, index) => {
    let isHit = frames.includes(page);
    let replacedPage = null;
    let type = "fault";

    if (isHit) {
      hits++;
      type = "hit";
    } else {
      faults++;
      if (frames.length < frameCount) {
        frames.push(page);
      } else {
        // Optimal replacement: find page that won't be used for the longest time
        let futurePages = referenceString.slice(index + 1);
        let farthestIdx = -1;
        let replaceIdx = -1;

        for (let i = 0; i < frames.length; i++) {
          let nextUse = futurePages.indexOf(frames[i]);
          if (nextUse === -1) {
            // If page is never used again, pick it
            replaceIdx = i;
            break;
          }
          if (nextUse > farthestIdx) {
            farthestIdx = nextUse;
            replaceIdx = i;
          }
        }

        replacedPage = frames[replaceIdx];
        frames[replaceIdx] = page;
      }
    }

    history.push({
      step: index + 1,
      page,
      frames: [...frames],
      isHit,
      replacedPage,
      type,
      explanation: isHit 
        ? `Page ${page} predicted to be useful (HIT).` 
        : (replacedPage !== null 
            ? `Page ${page} not in memory. Replaced ${replacedPage} as it won't be used for the longest time.`
            : `Page ${page} not in memory. Occupied empty frame.`)
    });
  });

  return { history, faults, hits, frameCount };
};
