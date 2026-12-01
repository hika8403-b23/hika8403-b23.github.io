//________
//ヒーロービジュアルの切り替え
//_____________


//配列をファイルパスで用意する
const mainImages = [
    'img/hero_visual_01.webp',
    'img/hero_visual_02.webp',
    'img/hero_visual_03.webp',
    'img/hero_visual_04.webp'
];

//要素を取得する
const topImage = document.querySelector('.hero_visual img');

//インデックス番号を変数として用意する
let imageIndex = 0;

//関数を用意する
function updateImage() {


    //要素にclass(is_fadeout)を与える
    topImage.classList.add('is_fadeout');

    setTimeout(() => {
        //インデックス番号を1増やす
        imageIndex++;
        //if文(インデックス番号が最大値を超えようとしたらゼロに戻す)
        if (imageIndex >= mainImages.length) {
            imageIndex = 0;
        }
        //画像のファイルパスを差し替える
        topImage.src = mainImages[imageIndex];
        //要素からclass(is_fadeout)を削除する
        topImage.classList.remove('is_fadeout');

    }, 800);


}

setInterval(() => {
    updateImage();
}, 4000);



//________
//タブの切り替え
//_____________

//要素を取得する
const tabs = document.querySelectorAll('.about_dog .tab_wrapper .tab');

const tabLine = document.querySelector('.about_dog .tab_wrapper .tab_line');

const tabContents = document.querySelectorAll('.about_dog .tab_content');


//ループ処理(for文)
for (let i = 0; i < tabs.length; i++) {

    //クリックイベント
    tabs[i].addEventListener('click', () => {

        //すべての.tabからclass(current)を削除する
        for (let j = 0; j < tabs.length; j++) {

            tabs[j].classList.remove('current');
        }

        //すべての.tab_contentからclass(show)を削除する
        for (let k = 0; k < tabContents.length; k++) {

            tabContents[k].classList.remove('show');
        }


        //class(current)を与える
        tabs[i].classList.add('current');

        //class(show)を与える
        tabContents[i].classList.add('show');

        //タブラインを移動させる
        tabLine.style.transform = `translateX(${350 * i}px)`;



    });




}




//_________
//フェードアップ
//_________

//要素を取得する
const element = document.querySelector('.about_important');

//スクロールイベント
window.addEventListener('scroll', () => {

    //要素の位置情報を取得する
    const rect = element.getBoundingClientRect();

    //要素の上端の情報を取り出す
    const top = rect.top;

    //要素の下端の情報を取り出す
    const bottom = rect.bottom;

    //if文で判定する
    //要素の上端がモニターの下端に入ったとき
    //要素の下端がモニターの上端に入ったとき
    if (top < window.innerHeight - 300 && bottom > 0) {
        element.classList.add('fadeUp');
    }
    // else {
    //     element.classList.remove('fadeUp');
    // }


    //要素にclassを与える
});







//__________
//ギャラリー
//__________

//配列データを用意する
const images = [
    'img/gallery_01_m.webp',
    'img/gallery_02_m.webp',
    'img/gallery_03_m.webp',
    'img/gallery_04_m.webp',
    'img/gallery_05_m.webp',
]

//要素を取得する
const mainImage = document.querySelector('.gallery_main_image img');

const thumbs = document.querySelectorAll('.gallery_thumbs li');


//インデックス番号を変数に設定する
let galleryIndex = 0;

//ループ処理(for文)
for (let i = 0; i < thumbs.length; i++) {
    //クリックイベントを追加
    thumbs[i].addEventListener('click', () => {

        galleryIndex = i;
        changeImage();

    });

    // nextBtn.addEventListener('click', () => {
    // mainImage.src = images[i];
    // });

};


//関数を作る
function changeImage() {

    //インデックス番号が最大値を超えようとしたら0に戻す
    //インデックス番号が0より小さくなろうとしたら最大値に戻す
    if (galleryIndex >= images.length) {
        galleryIndex = 0;
    } else if (galleryIndex < 0) {
        galleryIndex = images.length - 1;
    }


    //すべての要素からclass(current)を削除する
    for (let i = 0; i < thumbs.length; i++) {
        thumbs[i].classList.remove('current');
    }


    //配列からインデックス番目の画像を表示する
    mainImage.src = images[galleryIndex];

    //選択中の画像をハイライト表示
    thumbs[galleryIndex].classList.add('current');

}

//「次に進む」ボタン
const nextBtn = document.querySelector('.gallery_main_image .next_btn');


//クリックイベントを追加
nextBtn.addEventListener('click', () => {

    //インデックス番号を1増やす
    galleryIndex++;

    changeImage();

});




//前に戻るボタン
const preBtn = document.querySelector('.gallery_main_image .pre_btn');


//クリックイベントを追加
preBtn.addEventListener('click', () => {

    //インデックス番号を1減らす
    galleryIndex--;

    changeImage();


});





//__________________________________________
//よくあるお問い合わせ｜アコーディオンメニュー
//__________________________________________


//要素を取得する
const quesTexts = document.querySelectorAll('.ques_text');

const spins = document.querySelectorAll('.ques_text dd span');

const ansTexts = document.querySelectorAll('.ans_text')

//ループ処理(for文)
for (let i = 0; i < quesTexts.length; i++) {

    //クリックイベントを追加
    quesTexts[i].addEventListener('click', () => {
        //開閉状態を確認する
        const isOpen = ansTexts[i].classList.contains('open');



        //すべての質問文からclass[spin]を削除する

        for (j = 0; j < quesTexts.length; j++) {
            spins[j].classList.remove('spin');
        }

        //すべての回答文の高さをゼロにも戻す
        for (k = 0; k < ansTexts.length; k++) {
            ansTexts[k].style.height = '0';
            ansTexts[k].style.paddingTop = '0';
            ansTexts[k].style.paddingBottom = '0';

            ansTexts[k].classList.remove('open');
        }





        if (!isOpen) {
            //クリックされた質問文に対してclass[spin]を与える
            spins[i].classList.add('spin');

            //開いた状態を示すclass[open]ansTextsに与える
            ansTexts[i].classList.add('open');


            //ansTextsの高さを測定する
            const ansHeight = ansTexts[i].scrollHeight;

            //ansTextsに対して測定した高さを代入する

            ansTexts[i].style.height = `${ansHeight + 16}px`;
            ansTexts[i].style.paddingTop = `16px`;
            ansTexts[i].style.paddingBottom = `16px`;
        }






        //試走-ans_verまだspinsもtoggleしてない

        // for (k = 0; k < quesTexts.length; k++) {
        //     ansTexts[k].classList.remove('ans_ver');
        // }

        // ansTexts[i].classList.add('ans_ver');



    });


}








//____________________
//最新の西暦を取得する
//____________________


//要素を取得する
const thisYear = document.querySelector('#thisYear');

//最新の日時情報を取得する
const now = new Date();

//その中から西暦年を取り出す
const year = now.getFullYear();


//yearが2026と等しかったら
if (year === 2026) {
    thisYear.textContent = year;
    //yearが2026より大きかったら
} else if (year > 2026) {
    thisYear.textContent = `2026 - ${year}`;
}


// //要素に西暦年を出力する
// thisYear.textContent = year;