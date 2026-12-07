
document.addEventListener('DOMContentLoaded', function () {

    const form = document.getElementById('searchForm');
    const resultCount = document.getElementById('resultCount');
    const resultList = document.getElementById('resultList');

    const locationButton =
        document.getElementById('getLocationButton');

    const locationStatus =
        document.getElementById('locationStatus');

    const latitudeInput =
        document.getElementById('latitude');

    const longitudeInput =
        document.getElementById('longitude');

    // 現在地を取得
    locationButton.addEventListener('click', function () {

        if (!navigator.geolocation) {
            locationStatus.textContent =
                'このブラウザでは位置情報を利用できません。';
            return;
        }

        locationStatus.textContent = '現在地を取得しています...';

        navigator.geolocation.getCurrentPosition(
            function (position) {

                latitudeInput.value =
                    position.coords.latitude;

                longitudeInput.value =
                    position.coords.longitude;

                locationStatus.textContent =
                    '現在地を取得しました。';

            },
            function (error) {

                const messages = {
                    1: '位置情報の利用が許可されていません。',
                    2: '現在地を取得できませんでした。',
                    3: '位置情報の取得がタイムアウトしました。'
                };

                locationStatus.textContent =
                    messages[error.code] ||
                    '現在地の取得に失敗しました。';
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    });

    // 検索
    form.addEventListener('submit', async function (event) {

        event.preventDefault();

        const distance =
            document.getElementById('distance').value;

        // 距離検索時は現在地が必要
        if (
            distance !== '' &&
            (!latitudeInput.value || !longitudeInput.value)
        ) {
            resultCount.textContent =
                '距離検索を利用するには現在地を取得してください。';
            return;
        }

        const params = new URLSearchParams(
            new FormData(form)
        );

        resultCount.textContent = '検索中...';
        resultList.replaceChildren();

        try {
            const response = await fetch(
                'api/search.php?' + params.toString()
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || '検索に失敗しました。'
                );
            }

            resultCount.textContent =
                data.count + '件の病院が見つかりました。';

            displayResults(data.hospitals);

        } catch (error) {
            resultCount.textContent = '検索エラー';
            resultList.textContent = error.message;
        }
    });

    // 検索結果を表示
    function displayResults(hospitals) {

        resultList.replaceChildren();

        if (hospitals.length === 0) {
            resultList.textContent =
                '条件に一致する病院はありません。';
            return;
        }

        hospitals.forEach(function (hospital) {

            const card = document.createElement('div');
            card.className = 'hospital-card';

            const name = document.createElement('h3');
            name.textContent = hospital.name;

            const address = document.createElement('p');
            address.textContent =
                '住所：' + (hospital.address || '未登録');

            const phone = document.createElement('p');
            phone.textContent =
                '電話番号：' + (hospital.phone || '未登録');

            const department = document.createElement('p');
            department.textContent =
                '診療科目：' + (hospital.departments || '未登録');

            const hours = document.createElement('p');
            hours.textContent =
                '診療時間：' + (hospital.opening_hours || '未登録');

            const emergency = document.createElement('p');
            emergency.textContent =
                '救急対応：' +
                (Number(hospital.emergency) === 1 ? 'あり' : 'なし');

            const parking = document.createElement('p');
            parking.textContent =
                '駐車場：' +
                (Number(hospital.parking) === 1 ? 'あり' : 'なし');

            card.append(
                name,
                address,
                phone,
                department,
                hours,
                emergency,
                parking
            );

            // 距離情報がある場合だけ表示
            if (hospital.distance_meters !== undefined) {
                const distance = document.createElement('p');

                distance.textContent =
                    '現在地からの距離：約' +
                    (hospital.distance_meters / 1000).toFixed(1) +
                    ' km';

                card.appendChild(distance);
            }

            resultList.appendChild(card);
        });
    }

    // 条件リセット
    form.addEventListener('reset', function () {
        latitudeInput.value = '';
        longitudeInput.value = '';

        locationStatus.textContent =
            '現在地は未取得です。';

        resultCount.textContent =
            '検索条件を指定してください。';

        resultList.replaceChildren();
    });

});
