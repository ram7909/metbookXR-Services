const OPTIONS = {
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    numbers: "1234567890",
    specialCharacters: "!@#$%^&*()",
};

const DEFAULT_OPTIONS = {
    options: {
        lowercase: true,
        uppercase: true,
        numbers: true,
        specialCharacters: true,
    },
    length: 8
};

const randomChar = (char) => char.charAt(Math.floor(Math.random() * char.length));

const shuffleArray = (arr) => arr.sort(() => Math.random() - 0.5);

const generatePassword = (length = 0, options = null) => {
    if(length === 0){
        length = DEFAULT_OPTIONS.length;
    }
    if(options === null){
        options = DEFAULT_OPTIONS.options;
    }

    const optionsKeysLength = Object.values(options).filter(e => e).length;
    if (optionsKeysLength === 0) {
        throw new Error("NOT_ENOUGH_OPTIONS");
    }

    if (optionsKeysLength > length) {
        throw new Error("PASSWORD_TOO_SHORT");
    }

    const password = [];
    let characters = "";

    for (const property in options) {
        if (options[property] === true) {
            characters += OPTIONS[property];
            password.push(randomChar(OPTIONS[property]));
        }
    }

    for (let i = optionsKeysLength; i < length; i++) {
        password.push(randomChar(characters));
    }

    return shuffleArray(password).join("");
};


module.exports = generatePassword;