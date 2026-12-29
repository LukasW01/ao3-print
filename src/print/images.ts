const loads = (src: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => resolve(false), 15_000);

    image.onload = image.onerror = () => {
      clearTimeout(timer);
      resolve(image.naturalWidth > 0);
    };
    image.src = src;
  });
};

export const removeBrokenImages = async (html: string): Promise<string> => {
  const template = Object.assign(document.createElement("template"), {
    innerHTML: html,
  });

  const images = [...template.content.querySelectorAll("img")];
  if (!images.length) {
    return html;
  }

  await Promise.all(
    images.map(async (image) => {
      if (!(await loads(image.src))) {
        image.remove();
      }
    }),
  );

  return template.innerHTML;
};
